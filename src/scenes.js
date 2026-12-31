/* Shot data doubles as the storyboard and accessible transcript. */
globalThis.SHOTS=[
 {key:'intro',duration:6,stage:0,title:'Every stage leaves a history record.',sub:'A fictional contact journey through qualification, revenue and re-entry.',snapshot:0},
 {key:'prospect',duration:7,stage:0,title:'1. A new contact becomes a Prospect.',sub:'A form submission creates Rahul’s first lifecycle history record.',snapshot:0},
 {key:'fit',duration:7,stage:0,title:'Fit is a gate. Engagement is a score.',sub:'TAM fit and an eligible buying role are required for MQL qualification.',snapshot:0},
 {key:'score',duration:14,stage:0,title:'Signals build the qualification score.',sub:'All points, counts and time windows below are fictional examples.',snapshot:0},
 {key:'mql',duration:6,from:0,stage:1,title:'2. Fit + role + threshold = MQL.',sub:'Close the Prospect record and open a separate MQL history record.',snapshot:1},
 {key:'sal',duration:7,from:1,stage:2,title:'3. The BDR accepts the lead as SAL.',sub:'The required selected DISCO / MEDPICC criteria are confirmed.',snapshot:2},
 {key:'sql',duration:7,from:2,stage:3,title:'4. A confirmed meeting and deal create SQL.',sub:'Both conditions must be present. The history record links to the deal.',snapshot:3},
 {key:'sao',duration:7,from:3,stage:4,title:'5. Requirements gathered. Contract sent.',sub:'Both milestones establish SAO. A new history record opens.',snapshot:4},
 {key:'customer',duration:7,from:4,stage:5,title:'6. Closed Won establishes Customer.',sub:'The contract is signed. Payment is assumed received in this example.',snapshot:5},
 {key:'grace',duration:8,stage:5,title:'Expiry starts a two-month grace period.',sub:'An active renewal or another active contract prevents recycling.',snapshot:5},
 {key:'recycle',duration:7,from:5,stage:6,title:'7. No active contract: enter Recycle.',sub:'After the grace period, close Customer history and open Recycle.',snapshot:6},
 {key:'reentry',duration:8,from:6,stage:0,title:'A genuinely new action starts cycle two.',sub:'Preserve old history. Reset engagement and recheck fit and role.',snapshot:7},
 {key:'reject',duration:7,from:1,stage:6,title:'Disqualification also leads to Recycle.',sub:'MQL or SAL disqualification opens a Recycle history record.',branch:'qualification'},
 {key:'lost',duration:8,from:3,stage:6,title:'Closed Lost can recycle SQL or SAO.',sub:'First check for another active deal or a customer relationship.',branch:'lost'},
 {key:'catchup',duration:10,stage:3,title:'A new contact joins a deal already at SQL.',sub:'Create missing history, but never invent historical elapsed time.',late:true},
 {key:'precedence',duration:8,stage:4,title:'Multiple deals need explicit precedence.',sub:'Proposed demonstration rules protect active customer relationships.',snapshot:4},
 {key:'outro',duration:6,stage:0,title:'A complete journey. A new cycle. An audit trail.',sub:'Stage duration is exit time minus entry time, for each individual visit.',snapshot:7}
];
