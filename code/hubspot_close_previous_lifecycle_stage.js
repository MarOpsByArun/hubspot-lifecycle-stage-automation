const axios = require("axios");

exports.main = async (event, callback) => {
  const token = process.env.PRIVATE_APP_TOKEN;

  // ===== CONFIG =====
  // Replace with your Lifecycle Stage object type ID (format: 2-XXXXXXXX)
  const LIFECYCLE_OBJECT_TYPE_ID = "YOUR_OBJECT_TYPE_ID";
  const EXITED_PROPERTY = "date_exited";
  // ===== END CONFIG =====

  const contactId = event.inputFields.contactId;
  const currentLifecycleStageId = event.inputFields.currentLifecycleStageId;

  if (!token) throw new Error("Missing PRIVATE_APP_TOKEN secret.");
  if (!contactId) throw new Error("Missing contactId input.");
  if (!currentLifecycleStageId) throw new Error("Missing currentLifecycleStageId input.");
  if (LIFECYCLE_OBJECT_TYPE_ID === "YOUR_OBJECT_TYPE_ID") {
    throw new Error("Set LIFECYCLE_OBJECT_TYPE_ID in the CONFIG block.");
  }

  const headers = {
    Authorization: `Bearer ${token}`,
    "Content-Type": "application/json",
  };
  const transitionTimestamp = String(Date.now());

  const getAllAssociations = async (fromType, fromId, toType) => {
    const ids = [];
    let after;
    do {
      let res;
      try {
        res = await axios.get(
          `https://api.hubapi.com/crm/v4/objects/${fromType}/${fromId}/associations/${toType}`,
          { headers, params: { limit: 500, ...(after ? { after } : {}) } }
        );
      } catch (e) {
        throw new Error(
          `Association lookup failed ${fromType}/${fromId} -> ${toType}: HTTP ${e.response?.status} ` +
          JSON.stringify(e.response?.data || e.message)
        );
      }
      ids.push(...(res.data.results || []).map((r) => String(r.toObjectId)));
      after = res.data.paging?.next?.after;
    } while (after);
    return [...new Set(ids)];
  };

  const stageIds = await getAllAssociations("contacts", contactId, LIFECYCLE_OBJECT_TYPE_ID);

  const records = await Promise.all(
    stageIds.map(async (id) => {
      const res = await axios.get(
        `https://api.hubapi.com/crm/v3/objects/${LIFECYCLE_OBJECT_TYPE_ID}/${id}`,
        { headers, params: { properties: EXITED_PROPERTY } }
      );
      return res.data;
    })
  );

  // Ignore the record that triggered this workflow; close the previous open one
  const priorOpen = records.filter(
    (r) => String(r.id) !== String(currentLifecycleStageId) && !r.properties?.[EXITED_PROPERTY]
  );

  if (priorOpen.length > 1) {
    return callback({ outputFields: {
      status: "Skipped",
      reason: `Found ${priorOpen.length} prior open records`,
    }});
  }

  if (priorOpen.length === 1) {
    await axios.patch(
      `https://api.hubapi.com/crm/v3/objects/${LIFECYCLE_OBJECT_TYPE_ID}/${priorOpen[0].id}`,
      { properties: { [EXITED_PROPERTY]: transitionTimestamp } },
      { headers }
    );
    return callback({ outputFields: {
      status: "Closed previous stage",
      closedRecordId: priorOpen[0].id,
      transitionTimestamp,
    }});
  }

  return callback({ outputFields: { status: "No prior open stage found" } });
};
