const axios = require("axios");

exports.main = async (event, callback) => {
  const token = process.env.PRIVATE_APP_TOKEN;

  // ===== CONFIG =====
  const lifecycleObjectTypeId = "2-65746848";
  const lifecycleToContactAssociationTypeId = 98; // Lifecycle Stages -> Contact
  // ===== END CONFIG =====

  const dealId = event.inputFields.dealId;
  const lifecycleStageId = event.inputFields.lifecycleStageId;

  if (!token) throw new Error("Missing PRIVATE_APP_TOKEN secret.");
  if (!dealId) throw new Error("Missing dealId input.");
  if (!lifecycleStageId) throw new Error("Missing lifecycleStageId input.");

  const headers = {
    Authorization: `Bearer ${token}`,
    "Content-Type": "application/json",
  };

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

  const contactIds = await getAllAssociations("deals", dealId, "contacts");
  const processed = [];
  const failures = [];

  for (const contactId of contactIds) {
    try {
      await axios.put(
        `https://api.hubapi.com/crm/v4/objects/${lifecycleObjectTypeId}/${lifecycleStageId}/associations/contacts/${contactId}`,
        [{ associationCategory: "HUBSPOT_DEFINED", associationTypeId: lifecycleToContactAssociationTypeId }],
        { headers }
      );
      processed.push(contactId);
    } catch (e) {
      failures.push({ contactId, error: JSON.stringify(e.response?.data || e.message) });
    }
  }

  if (failures.length) {
    throw new Error(`Deal ${dealId}: failures ${JSON.stringify(failures)}`);
  }

  callback({ outputFields: { contactsProcessed: processed.length } });
};
