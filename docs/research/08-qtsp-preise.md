# Qualified RFC 3161 timestamps at low volume (research 2026-11-18)

Source: research subagent, providers' official price pages.

**Trusted List check (2026-11-18, official TSL XML via the EU LOTL):**
- **Mensatek** (ASETEC INGENIERIA DE SISTEMAS, S.L., `https://tsl.digital.gob.es/TSL.xml`): service type QTST, "MENSATEK QUALIFIED TSU01 - 2026", **granted** since 2026-11-04. The previous TSU01 is withdrawn as of the same date (certificate rotation).
- **Disig** (`http://tl.nbu.gov.sk/kca/tsl/tsl.xml`): several QTST services **granted**, including "(198) CA Disig Qualified TSA 1" (granted since 2026-08-11).
- Also checked: **Aruba**, **Namirial**, **InfoCert** (IT TL), **Certigna** (FR TL), **GLOBALTRUST** and **A-Trust** (AT TL): each has QTST services with status **granted**. Universign was not found under that name; its status is unverified.
- The TSL entries contain the services' certificates (ServiceDigitalIdentity). These become our pinned trust anchors for "qualifiziert" (ADR-0004).

**Still open:** whether these providers sell to Austrian companies, and whether EU B2B reverse charge applies to VAT.

Prices are for ~50 stamps per year:

| # | Provider | Smallest package (verbatim) | Validity | Protocol / auth | ≈ €/year for 50 (net) |
|---|---|---|---|---|---|
| 1 | **Mensatek / ASETEC (ES)** | "From €10, for any amount you like"; €10 = 233 credits (€0.043/credit, checked in the customer area 2026-11-18), 1 credit/stamp; invoiced to an AT company with UID as "Exento de IVA" (reverse charge); customer area Spanish only | **"They never expire"** | RFC 3161 HTTPS POST, **HTTP Basic** or client certificate | **~€2** (a €10 top-up lasts for years) |
| 2 | InfoCert via Openapi.com (IT) | "100: €9.70 + VAT" | 10 years | Openapi JSON API, unclear whether raw RFC 3161 is offered | ~€9.70 |
| 3 | **Disig (SK)** | "TS 100: 11,67 € without VAT" | ≥365 days, token valid 3 years | RFC 3161 HTTP(S); auth via access-token certificate; e-shop | €11.67 |
| 4 | Aruba (IT) | "Pack of 50: €13.50 + VAT" | not stated | user/password; endpoint known only from third-party guides | €13.50 |
| 5 | Namirial (IT) | "Pack of 100: 25,00€ +VAT" | never expire | RFC 3161 Basic, credentials via sales | €25 |
| 6 | Certigna (FR) | "100 tokens: 36 € HT" | 1 year | RFC 3161 API | €36 |
| 7 | Universign (FR) | "Pack of 100: 39€" | 1 year | API on request | €39 |
| 8 | GLOBALTRUST (AT) | "1.000 … EUR 185,00/Jahr" | expires at year end | RFC 3161 | €185 |

**Not suitable / no price found:**
- **A-Trust:** free only for private individuals signing via their A-Trust account; for businesses: "contact sales".
- **Certum, D-Trust, Sectigo, Swisscom, Buypass, Evrotrust:** price only on request or by contract.
- **SK ID Solutions:** ≥ ~€36/month.
- **Free public TSAs:** Slovakia's NASES TSA is restricted to e-government use. Slovenia's SI-TSA states no terms.

**Consequence:** the qualified timestamp no longer has a cost problem. It is a generic RFC 3161 client with HTTP Basic auth, and the provider is just configuration. Mensatek is the cheapest; Disig is the fallback.

## Sources

- <https://www.mensatek.com/en/precios.php>
- <https://www.mensatek.com/api-sellado-de-tiempo-en.html>
- <https://www.mensatek.com/psc/MST_PDS_TSU_EN_v1.r4.pdf>
- <http://eidas.disig.sk/en/qualified-electronic-time-stamps/pricelist/>
- <https://eidas.disig.sk/en/timestamp/>
- <https://openapi.com/products/infocert-timestamps>
- <https://www.aruba.it/en/time-stamping-price-list.aspx>
- <https://www.namirial.global/?p=372>
- <https://www.certigna.com/famille-de-services/horodatage/>
- <https://universign.com/en/prices>
- <https://globaltrust.eu/produkte/qualified-timestamp/>
- <https://www.a-trust.at/en/products/signature_solutions_for_companies/timestamp_and_ltv>
- <https://www.slovensko.sk/_img/CMS4/Podmienky_pouzivania_sluzby-NASES-TSA.pdf>

## Update 2026-11-18 (afternoon): German-language options

Austrian QTST services on the AT list: A-Trust (3 granted), GLOBALTRUST (2 granted, 1 withdrawn), Swisscom IT Services Finance S.E. (Vienna, 1 granted).

| Provider | Price for 20–100/yr | German | Self-service | Access |
|---|---|---|---|---|
| **DGN Deutsches Gesundheitsnetz Service GmbH** (DE list: "DGN Zeitstempelservice" granted) | "0-5 Zeitstempel 0,00 €/Stück", "6-99 Zeitstempel 0,09 €/Stück", "5 Zeitstempel/Monat kostenlos", "Keine monatlichen Gebühren - keine Mindestabnahme" | yes | free online registration | RFC 3161 over HTTPS, "ausschließlich über einen authentifizierten Zugriff"; method to confirm |
| GLOBALTRUST (AT) | 1,000/yr EUR 185; the order form only offers "individuelles Angebot"; best-price guarantee "Differenz + 10%" | yes | quote form | user/password |
| A-Trust (AT) | no business price published | yes | sales contact | unknown |
| Swisscom (AT entity) | no price; smallest package 1,800 units/yr | yes | request an offer | unknown |
| D-Trust (DE) | no price | yes | no | client certificate |
| AlfaTrust (RO) | 6,000 for EUR 250 over 24 months | no | yes | unknown |

**Consequence:** DGN is the most suitable for German-speaking SMEs (free at a monthly rhythm) if it accepts Austrian customers and offers user/password access. Still to confirm by registering: endpoint URL, auth, AT customers, billing.

Sources:
- <https://www.dgn.de/dgn-zeitstempeldienst/>
- <https://www.dgn.de/support/article/dgn-preisblatt/>
- <https://globaltrust.eu/produkte/qualified-timestamp/>
- <https://order.globaltrust.eu/php/formservice.php?form=order_timestamp>
- <https://www.a-trust.at/de/produkte/signaturlösungen_für_unternehmen/zeitstempel_und_ltv/>
- <https://trustservices.swisscom.com/en/products/service-packages>
- <https://qtsa.eu/>
- DE trusted list: <https://tl.bundesnetzagentur.de/TL-DE.xml>

## Update 2026-12-25: re-check of German-speaking providers

Trigger: the owner's Google search "eidas timestamp kaufen". Checked: all granted QTST providers on the EU trusted lists (147 entries; the BG, HU and PL lists did not load in that run), provider pages, DGN's terms and setup guide.

| Provider | Result |
|---|---|
| **DGN (DE)** | Best German-language candidate. 5 stamps/month free, 6-99 at EUR 0.09, no minimum, 4 weeks' notice. Registration open to companies, authorities and private persons. `granted` on the DE list. Endpoint from DGN's Adobe guide: `https://zeitstempel.dgn.de/tss`; an anonymous request returns `401`, `WWW-Authenticate: Basic`. The terms (2017) require SEPA direct debit for the Standard tariff. **Open:** acceptance of Austrian companies (no page excludes or confirms it), token policy OID, a real stamp. |
| **GLOBALTRUST (AT)** | Second German-language candidate. Product page: 1,000 for EUR 185/year, unused stamps expire at year end; an own page dated 2023-04-14 also lists "100 time stamps/year: 20 euros" as the minimum. Order form in German, Austria preselected, individual offer. HTTP Basic confirmed on ports 10080 and 13080 (anonymous request, 401). **Open:** is the EUR 20 tier still sold; a real stamp. |
| A-Trust (AT) | Unchanged: businesses via sales, no price. |
| AlfaTrust / qtsa.eu (RO) | German sales page, but smallest package 6,000 for EUR 250. The page now says 12 months' validity (search snippet: 24). |
| Namirial (IT) | German shop; 100 for EUR 25, never expire, activation within 90 days. HTTP Basic confirmed (401). Its Italian purchase guide (2022) limits the stamps to its own FirmaCerta software. Reserve only. |
| Netlock (HU) | RFC 3161 through a personal URL; English/Hungarian only; prices only in the app. |
| ProofSnap (UAE) | Browser extension for web captures, stamps from Disig, USD 2.50-5 each, 12 months. No RFC 3161 endpoint. |
| Universign, Certigna (FR), Global Trusted Sign (PT), Lleida.net (ES) | Small packs (about EUR 36-39 per 100; Lleida.net from EUR 0.03 each), no German. |
| Sellat (ES), DataLegale (IT), StampR (BG) | EUR 3 to 6.80 per single stamp. No plain RFC 3161 endpoint documented. Resellers of FNMT-RCM / unnamed / B-Trust. |
| Utimaco, SIGN8, D-Trust, exceet, Netcetera (DE) | `granted` on the DE list. Utimaco: RFC 3161, sales contact, no price. SIGN8, D-Trust: no self-service timestamp offer found. exceet: site not readable. Netcetera: not checked. |
| SSLplus, primesign (AT), Signius, secrypt (DE) | Integrators or signature vendors; no self-service timestamp price. |
| SK ID Solutions (EE) | from EUR 3,600/month. |
| Mensatek (ES) | Unchanged: from EUR 10, credits never expire, 1 credit per stamp; website ES/EN. |

**Technical check:** the DE trusted list is signed with `xmldsig-more#sha256-rsa-MGF1` (RSA-PSS), which goxmldsig v1.6.1 rejects. Until that is supported, DGN stamps cannot be confirmed as qualified by our verifier. The AT list (GLOBALTRUST) verifies.

**Consequence:** Mensatek remains the only proven provider. Candidates in this order: GLOBALTRUST (technically ready), DGN (needs the RSA-PSS change), Namirial (reserve).

Law: EU-wide recognition of qualified timestamps is now Art. 24a(6) eIDAS (Art. 41(3) was deleted by Regulation (EU) 2024/1183).

Sources: <https://www.dgn.de/dgn-zeitstempeldienst/>, <https://www.dgn.de/support/article/dgn-zeitstempeldienst-in-adobe-acrobat-pro-verwenden/>, <https://www.dgn.de/support/wp-content/uploads/sites/2/2017/09/027_dgnNutzungsbedingungen_dgnZeitstempeldienst.pdf>, <https://tl.bundesnetzagentur.de/TL-DE.xml>, <https://qtsa.eu/purchase/>, <https://www.namirial.global/timestamps>, <https://netlock.com/qualified-timestamp>, <https://sellat.app/precios>, <https://datalegale.it/de/packages>, <https://stampr.eu/de/stamp>, <https://timestamping.skidsolutions.eu/>, <https://www.mensatek.com/en/precios.php>
