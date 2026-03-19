const fs = require("fs");
const path = require("path");

const { runPipeline } = require("../../data_lake/pipeline");

function readJson(jsonPath) {
  const absolutePath = path.resolve(jsonPath);
  const content = fs.readFileSync(absolutePath, "utf8");
  return JSON.parse(content);
}

async function main() {
  const inputPath = process.argv[2];
  const outputPath = process.argv[3];
  const userId = process.argv[4] || null;

  if (!inputPath) {
    throw new Error(
      "Usage: node backend/airflow/scripts/run_pipeline.js <ocr-results.json> [output.json]"
    );
  }

  const ocrResults = readJson(inputPath);
  const pipelineResults = await runPipeline(ocrResults, { userId });
  const normalizedResults = Array.isArray(pipelineResults)
    ? pipelineResults
    : [pipelineResults];

  if (outputPath) {
    const absoluteOutputPath = path.resolve(outputPath);
    fs.mkdirSync(path.dirname(absoluteOutputPath), { recursive: true });
    fs.writeFileSync(
      absoluteOutputPath,
      JSON.stringify(normalizedResults, null, 2),
      "utf8"
    );
  }

  console.log(JSON.stringify(normalizedResults, null, 2));
}

main().catch((error) => {
  console.error(error.message);
  process.exit(1);
});
