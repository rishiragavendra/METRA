# Prototype Scope, Metrology Disclaimers & Future Roadmap

## 1. Metrological Compliance Disclaimers
1. **Pre-Evaluation vs Official Certification**: NAWI SMARTTEST provides compliance assistance, pre-evaluation analytics, and report automation based on OIML Recommendation R 76. It does not replace formal statutory certification issued by designated National Metrology Institutes (e.g. CSIR-NPL) or Legal Metrology Controllers.
2. **Controlled Source Integrity**: All MPE limits and formulas implemented in this release are drawn directly from official OIML R 76-1:2006 (E) publications. Any custom specialized tests not yet standardized in R 76 are flagged as `RULE CONFIGURATION REQUIRED` rather than fabricating values.
3. **Statistical Correlation vs Causation**: Factory Quality Intelligence insights and anomaly detection flags identify *statistical correlations* (e.g. between component batches, torque settings, and repeatability variance). They provide advisory diagnostic insights and require engineering validation.

---

## 2. Future Extensions & Remote Testing Architecture
- **Automated Test Equipment (ATE) Interface**: Direct hardware integration via Modbus TCP, RS-232/RS-485 serial indicators, and OPC-UA.
- **Edge Gateway & Machine Vision**: Automatic optical character recognition (OCR) of indicator displays and automated robotic mass placers for remote laboratory evaluation.
- **Hardware Security Module (HSM)**: Cryptographic signing of test certificates using FIPS 140-2 Level 3 physical HSMs.
