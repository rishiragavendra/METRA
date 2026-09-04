# Versioned OIML R 76 Rules Engine Architecture

## 1. Hierarchy and Architectural Isolation

The rules engine is architected as an isolated service ensuring metrological compliance decisions are strictly decoupled from user interface code:

```
STANDARD (e.g. OIML R 76)
   └── STANDARD VERSION (e.g. 2006 (E))
         └── RULE (e.g. R76-2006-MPE-01)
               └── RULE VERSION (e.g. 1.0.0 - Locked)
                     ├── TEST DEFINITION (Weighing Performance, Annex A.4.4)
                     ├── FORMULA DEFINITION (P = I + 0.5e - ΔL, Ec = E - E0)
                     └── ACCEPTANCE CRITERIA (Table 6 MPE Piecewise Bounds)
```

---

## 2. Version Locking & Historical Report Invariance
- Once a test report is released under a specific rule version (e.g., `1.0.0`), the report permanently maintains its cryptographic association with that exact rule version.
- When new amendments or revisions to OIML R 76 are published:
  1. A new `RuleVersion` record is drafted (`DRAFT` state).
  2. The metrology admin reviews and activates the new version (`ACTIVE` state).
  3. The previous version transitions to `RETIRED` state.
  4. Historical test records are **never recalculated** against the new version, ensuring absolute legal metrology audit integrity.

---

## 3. Supported Metrological Formulas

### 3.1 Maximum Permissible Error (MPE) Calculation (Clause 3.5.1, Table 6)
Given verification scale interval $e$ and number of scale intervals $n = m / e$:

| Accuracy Class | Zone 1 ($\pm 0.5 e$) | Zone 2 ($\pm 1.0 e$) | Zone 3 ($\pm 1.5 e$) |
|---|---|---|---|
| **Class I (Special)** | $0 \le m \le 50,000 e$ | $50,000 e < m \le 200,000 e$ | $m > 200,000 e$ |
| **Class II (High)** | $0 \le m \le 5,000 e$ | $5,000 e < m \le 20,000 e$ | $20,000 e < m \le 100,000 e$ |
| **Class III (Medium)** | $0 \le m \le 500 e$ | $500 e < m \le 2,000 e$ | $2,000 e < m \le 10,000 e$ |
| **Class IIII (Ordinary)**| $0 \le m \le 50 e$ | $50 e < m \le 200 e$ | $200 e < m \le 1,000 e$ |

*In-Service Multiplier*: For in-service inspection, MPE limits are doubled ($2 \times \text{MPE}$).

### 3.2 Elimination of Rounding Error (Annex A.4.4.3)
$$\text{Calculated Indication } P = I + \frac{1}{2} e - \Delta L$$
$$\text{Uncorrected Error } E = P - L$$
$$\text{Zero Error } E_0 = I_0 + \frac{1}{2} e - \Delta L_0$$
$$\text{Corrected Error } E_c = E - E_0$$

### 3.3 Repeatability (Clause 3.6.1)
$$\text{Spread } = I_{\max} - I_{\min} \le |\text{MPE}(L)|$$

### 3.4 Eccentricity / Off-Center Loading (Clause 3.6.2)
$$\text{Test Load } L = \frac{1}{3} \text{Max} \quad (\text{or } \frac{1}{n-1} \text{Max})$$
$$\text{For each corner position (Center, Front-Left, Back-Left, Back-Right, Front-Right)}: |E_c| \le |\text{MPE}(L)|$$
