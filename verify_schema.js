
import { analyzeJobDescription } from './src/utils/analyzer.js';
import fs from 'fs';

const mockJD = `
We are looking for a Software Engineer.
This is a very short JD but we want to test that the analyzer still works.
`;

const result = analyzeJobDescription(mockJD, "TestCorp", "Tester");
const output = [];

output.push("Analysis Result Keys: " + JSON.stringify(Object.keys(result)));
output.push("Extracted Skills: " + JSON.stringify(result.extractedSkills, null, 2));
output.push("Plan7Days Exists: " + !!result.plan7Days);
output.push("Checklist is Array: " + Array.isArray(result.checklist));
output.push("RoundMapping is Array: " + Array.isArray(result.roundMapping));
output.push("Final Score: " + result.finalScore);
output.push("Company Intel: " + JSON.stringify(result.companyIntel));

if (!result.plan7Days) output.push("FAIL: plan7Days missing");
if (!result.checklist) output.push("FAIL: checklist missing");
if (result.finalScore === undefined) output.push("FAIL: finalScore missing");

if (Object.keys(result.extractedSkills).includes("coreCS")) {
    output.push("SUCCESS: camelCase keys present");
} else {
    output.push("FAIL: camelCase keys missing");
}

fs.writeFileSync('verify_result.txt', output.join('\n'));
console.log("Verification complete.");
