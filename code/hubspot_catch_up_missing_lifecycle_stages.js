const axios = require("axios");

exports.main = async (event, callback) => {
  // ===== CONFIG =====
  // Replace with your Lifecycle Stage object type ID (format: 2-XXXXXXXX)
  const OBJECT_TYPE = "YOUR_OBJECT_TYPE_ID";
  // Replace with the Lifecycle Stage -> Contact association type ID
  const CONTACT_ASSOCIATION_TYPE_ID = "YOUR_ASSOCIATION_TYPE_ID";
  const ASSOCIATION_CATEGORY = "HUBSPOT_DEFINED";

  const STAGES = ["Prospect", "MQL", "SAL", "SQL", "SAO", "Customer"];
  const PROPERTIES = {
    stage: "stage_name",
    name: "name",
    entered: "date_entered",
    exited: "date_exited",
  };
  // ===== END CONFIG =====

  const token = process.env.PRIVATE_APP_TOKEN;
  const dealId = String(event.inputFields.dealId || "").trim();
  const rawTarget = String(event.inputFields.targetStage || "").trim();
  const targetStage = STAGES.find((s) => s.toLowerCase() === rawTarget.toLowerCase());

  if (!token) throw new Error("Missing PRIVATE_APP_TOKEN secret.");
  if (!dealId) throw new Error("Missing dealId input.");
  if (!targetStage) throw new Error("Missing or invalid targetStage.");
  if (OBJECT_TYPE === "YOUR_OBJECT_TYPE_ID") {
    throw new Error("Set OBJECT_TYPE in the CONFIG block.");
  }
  if (CONTACT_ASSOCIATION_TYPE_ID === "YOUR_ASSOCIATION_TYPE_ID") {
    throw new Error("Set CONTACT_ASSOCIATION_TYPE_ID in the CONFIG block.");
  }

  const client = axios.create({
    baseURL: "https://api.hubapi.com",
    headers: { Authorization: `Bearer ${token}`, "Content-Type": "application/json" },
    timeout: 10000,
  });

  async function request(method, url, data, params) {
    try {
      const res = await client.request({
        method, url,
        ...(data !== undefined ? { data } : {}),
        ...(params !== undefined ? { params } : {}),
      });
      return res.data;
    } catch (e) {
      throw new Error(
        `${method.toUpperCase()} ${url}: HTTP ${e.response?.status || "unknown"}; ` +
        JSON.stringify(e.response?.data || { message: e.message })
      );
    }
  }

  async function getAssociations(fromType, id, toType) {
    const ids = [];
    let after;
    do {
      const data = await request("get",
        `/crm/v4/objects/${fromType}/${id}/associations/${toType}`,
        undefined, { limit: 500, ...(after ? { after } : {}) });
      for (const a of data.results || []) ids.push(String(a.toObjectId));
      after = data.paging?.next?.after;
    } while (after);
    return [...new Set(ids)];
  }

  const contactIds = await getAssociations("deals", dealId, "contacts");
  if (!contactIds.length) {
    return callback({ outputFields: { status: "No Contacts on Deal", recordsCreated: 0 } });
  }

  const results = [];
  let recordsCreated = 0;

  const targetIndex = STAGES.indexOf(targetStage);
  const requiredStages = STAGES.slice(0, targetIndex + 1);
  const laterStages = STAGES.slice(targetIndex + 1);

  for (const contactId of contactIds) {
    const recordIds = await getAssociations("contacts", contactId, OBJECT_TYPE);
    const records = [];
    for (const rid of recordIds) {
      records.push(await request("get", `/crm/v3/objects/${OBJECT_TYPE}/${rid}`,
        undefined, { properties: Object.values(PROPERTIES).join(",") }));
    }

    const stageOf = (r) => String(r.properties?.[PROPERTIES.stage] || "").trim().toLowerCase();

    if (records.some((r) => stageOf(r) === "recycle")) {
      throw new Error(`Contact ${contactId} has Recycle history; first-cycle catch-up cannot safely run.`);
    }

    const existing = new Set(records.map(stageOf));

    if (laterStages.some((s) => existing.has(s.toLowerCase()))) {
      results.push({ contactId, status: "Skipped: already has a later stage" });
      continue;
    }

    const ts = String(Date.now());
    const created = [];

    for (const stage of requiredStages) {
      if (existing.has(stage.toLowerCase())) continue;

      const properties = {
        [PROPERTIES.stage]: stage,
        [PROPERTIES.name]: `${stage}-Contact${contactId}-Deal${dealId}`,
        [PROPERTIES.entered]: ts,
      };
      if (stage !== targetStage) properties[PROPERTIES.exited] = ts;

      const rec = await request("post", `/crm/v3/objects/${OBJECT_TYPE}`, {
        properties,
        associations: [{
          to: { id: contactId },
          types: [{
            associationCategory: ASSOCIATION_CATEGORY,
            associationTypeId: Number(CONTACT_ASSOCIATION_TYPE_ID),
          }],
        }],
      });

      existing.add(stage.toLowerCase());
      recordsCreated += 1;
      created.push({ stage, recordId: String(rec.id) });
    }

    results.push({ contactId, status: created.length ? "Created missing stages" : "No missing stages", created });
  }

  callback({ outputFields: { status: "Completed", recordsCreated, details: JSON.stringify(results) } });
};
