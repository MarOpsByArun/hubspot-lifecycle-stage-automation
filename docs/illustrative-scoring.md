# Illustrative MQL scoring

**Every number on this page is fictional. None is a disclosed production value.**

I show the structure of qualification without publishing the actual point weights, thresholds, counts or lookback windows.

## Gates

The demonstration qualifies a contact only when all three conditions hold:

1. The company fits the TAM criteria: revenue, region, industry and employee count.
2. The contact has an eligible buying role. This can include a manager or technical evaluator.
3. The combined illustrative score reaches 70 points.

In this simple model, role and authority fit signals contribute to the combined score alongside engagement. A high score cannot bypass the TAM or eligible-role gates. VP and C-level roles have a higher example fit contribution, not exclusive eligibility.

## Fictional example

| Signal | Example points | Running total |
| :--- | ---: | ---: |
| Eligible VP buying role | 10 | 10 |
| Purchasing authority | 5 | 15 |
| Three home page visits | 5 | 20 |
| Two product page visits | 10 | 30 |
| One attended event | 15 | 45 |
| Email open | 2 | 47 |
| Email click | 5 | 52 |
| Email reply | 10 | 62 |
| Asset download | 8 | 70 |

The fictional activity lookback is 30 days, with a 90-day event window. These are aggregate example contributions per signal, not claims about per-click scoring or a real HubSpot score property. The animation counts up one contribution at a time.

Purchasing authority adds fit evidence; it is not shown as a mandatory gate. The pictured contact is a VP, but a qualifying manager can reach the same threshold through a different mix of weighted signals. No real manager-role weighting is disclosed.

## Scope

The wider framework uses distinct weights for opens, clicks and replies, score decay and negative scoring. Examples of negative categories supplied for this project include invalid addresses, students, competitors, contacts outside the TAM and visits focused on careers pages. Unsubscribed status is also relevant to eligibility and communication restrictions.

These branches are deliberately excluded from the positive MQL scoring sequence. Their existence is acknowledged rather than presenting the example as the entire scoring system. A numerical score never overrides consent, suppression or email validity requirements.
