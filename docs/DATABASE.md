# Database Architecture & Entity Relationships — NAWI SMARTTEST

NAWI SMARTTEST utilizes a normalized relational schema designed for PostgreSQL 16 (with SQLite local embedded auto-fallback).

---

## 1. Entity-Relationship Summary

```
                       +-----------------------+
                       |     manufacturers     |
                       +-----------+-----------+
                                   | 1:N
                                   v
+------------------+     +-------------------+     +-------------------------+
|   laboratories   |     |    instruments    |<----+  instrument_components  |
+--------+---------+     +---------+---------+     +-------------------------+
         | 1:N                     | 1:N
         |                         +---------------+
         | 1:N                     |               |
         v                         v               v
+------------------+     +-------------------+   +-------------------------+
|calibration_records|    |   test_sessions   |   |     evidence_files      |
+------------------+     +---------+---------+   +-------------------------+
                                   | 1:N
                                   +---------------+
                                   |               |
                                   v               v
                         +-------------------+   +-------------------------+
                         | test_observations |   |         reports         |
                         +---------+---------+   +------------+------------+
                                   | 1:N                      | 1:N
                                   v                          v
                         +-------------------+   +-------------------------+
                         | test_calculations |   |    report_revisions     |
                         +-------------------+   +-------------------------+
```

---

## 2. Core Tables and Metrological Constraints

### `instruments`
- `id` (UUID, Primary Key)
- `instrument_id` (VARCHAR(100), Unique, Indexed, e.g. `NAWI-2026-000001`)
- `model` (VARCHAR(100), Indexed)
- `serial_number` (VARCHAR(100), Unique, Indexed)
- `accuracy_class` (`CLASS_I`, `CLASS_II`, `CLASS_III`, `CLASS_IIII`)
- `max_capacity` (FLOAT, $Max > 0$)
- `min_capacity` (FLOAT, $Min > 0, Min < Max$)
- `verification_scale_interval` (FLOAT, $e > 0$)
- `display_resolution` (FLOAT, $d > 0, d \le e$)
- `scale_interval_count` (INTEGER, $n = Max / e$)
- `load_cell_batch` (VARCHAR(100), Indexed)
- `status` (`ACTIVE`, `UNDER_TEST`, `HIGH_RISK`, `APPROVED`, `ARCHIVED`)

### `rules` & `rule_versions`
- `standard_version_id` (Foreign Key to `standard_versions.id`)
- `rule_code` (e.g. `R76-2006-MPE-01`)
- `clause_reference` (e.g. `Clause 3.5.1`)
- `formula_expression` (Text)
- `criteria_definition` (JSON)
- `status` (`ACTIVE`, `RETIRED`, `DRAFT`)

### `audit_logs` (Append-Only)
- `id` (UUID, Primary Key)
- `user_id`, `user_email`, `user_role`
- `action` (`CREATE`, `UPDATE`, `OBSERVATION_RECORDED`, `CALCULATION_EXECUTED`, `REPORT_RELEASED`, etc.)
- `resource_type`, `resource_id`
- `old_values` (JSON), `new_values` (JSON)
- `change_reason` (Text)
- `timestamp` (DateTime, Indexed)
