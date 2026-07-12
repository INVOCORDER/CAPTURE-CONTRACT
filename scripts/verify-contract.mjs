#!/usr/bin/env node

import fs from "node:fs";

const failures = [];

const contract = JSON.parse(
  fs.readFileSync(
    "capture-contract.json",
    "utf8"
  )
);

const version = fs.readFileSync(
  "VERSION",
  "utf8"
).trim();

if (
  contract.object_type !==
  "INVOCORDER_CAPTURE_CONTRACT"
) {
  failures.push("object type mismatch");
}

if (
  contract.contract_version !== version
) {
  failures.push(
    "VERSION must equal contract_version"
  );
}

for (const key of [
  "required_record_classes",
  "mandatory_rules",
  "required_boundary_fields",
  "required_record_fields"
]) {
  if (
    !Array.isArray(contract[key]) ||
    contract[key].length === 0
  ) {
    failures.push(`${key} must be non-empty`);
  }
}

for (const claim of [
  "proves_truth",
  "proves_safety",
  "proves_authorization",
  "proves_admissibility",
  "proves_external_reality"
]) {
  if (contract.non_claims?.[claim] !== false) {
    failures.push(
      `non-claim must remain false: ${claim}`
    );
  }
}

for (const requiredFile of [
  "CAPTURE_CONTRACT.md",
  "OMISSION_DOCTRINE.md",
  "BOUNDARY_FACTS.md",
  "REPLAY_BUNDLE_REQUIREMENTS.md",
  "NON_CLAIMS.md"
]) {
  if (!fs.existsSync(requiredFile)) {
    failures.push(
      `required doctrine file missing: ${requiredFile}`
    );
  }
}

const result = {
  schema:
    "invocorder.capture_contract.verification.v1",
  status:
    failures.length === 0
      ? "INVOCORDER_CAPTURE_CONTRACT_VERIFIED"
      : "INVOCORDER_CAPTURE_CONTRACT_FAILED",
  contract_version:
    contract.contract_version,
  rule_count:
    contract.mandatory_rules?.length ?? 0,
  failures_count: failures.length,
  failures
};

console.log(JSON.stringify(result, null, 2));

if (failures.length > 0) {
  process.exit(1);
}

console.log(
  "INVOCORDER_CAPTURE_CONTRACT_VERIFY_PASS=true"
);
