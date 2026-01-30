const fs = require("fs");
const path = require("path");
const csv = require("csv-parser");
const axios = require("axios");
const { createObjectCsvWriter } = require("csv-writer");

const BASE_URL = "http://localhost:3000";
const INPUT_DIR = "input";
const OUTPUT_DIR = "output2";

if (!fs.existsSync(OUTPUT_DIR)) {
  fs.mkdirSync(OUTPUT_DIR);
}

function extractPath(fullUrl) {
  try {
    const u = new URL(fullUrl);
    return u.pathname.replace(/\/$/, "");
  } catch {
    return null;
  }
}

function friendlyMessage(status) {
  const map = {
    401: "Unauthorized",
    403: "Forbidden",
    404: "Route not found",
    500: "Server error",
    502: "Bad gateway",
    503: "Service unavailable"
  };
  return map[status] || "Unknown error";
}

async function checkUrl(path) {
  try {
    const res = await axios.get(`${BASE_URL}${path}`, {
      timeout: 5000,
      validateStatus: () => true
    });

    if (res.status === 200) {
      return { resolved: "YES", unresolved_code: "", error_response: "" };
    }

    return {
      resolved: "NO",
      unresolved_code: res.status,
      error_response: friendlyMessage(res.status)
    };
  } catch (err) {
    if (err.code === "ECONNREFUSED") {
      return { resolved: "NO", unresolved_code: "ERROR", error_response: "Server unreachable" };
    }

    if (err.code === "ECONNABORTED") {
      return { resolved: "NO", unresolved_code: "TIMEOUT", error_response: "Request timeout" };
    }

    return { resolved: "NO", unresolved_code: "ERROR", error_response: "Unknown error" };
  }
}

function processFile(inputFile) {
  return new Promise((resolve) => {
    const urls = [];
    const results = [];

    const baseName = path.basename(inputFile, ".csv");
    const CSV_OUTPUT = path.join(OUTPUT_DIR, `${baseName}_result.csv`);
    const JSON_OUTPUT = path.join(OUTPUT_DIR, `${baseName}_result.json`);

    fs.createReadStream(path.join(INPUT_DIR, inputFile))
      .pipe(csv())
      .on("data", row => {
        if (row.url) urls.push(row.url);
      })
      .on("end", async () => {
        for (const stagingUrl of urls) {
          const pathOnly = extractPath(stagingUrl);

          if (!pathOnly) {
            results.push({
              url: stagingUrl,
              resolved: "NO",
              unresolved_code: "INVALID_URL",
              error_response: "Invalid URL format"
            });
            continue;
          }

          const status = await checkUrl(pathOnly);

          results.push({
            url: pathOnly,
            resolved: status.resolved,
            unresolved_code: status.unresolved_code,
            error_response: status.error_response
          });
        }

        fs.writeFileSync(JSON_OUTPUT, JSON.stringify(results, null, 2));

        const writer = createObjectCsvWriter({
          path: CSV_OUTPUT,
          header: [
            { id: "url", title: "url" },
            { id: "resolved", title: "resolved" },
            { id: "unresolved_code", title: "unresolved_code" },
            { id: "error_response", title: "error_response" }
          ]
        });

        await writer.writeRecords(results);

        console.log(`DONE: ${inputFile}`);
        console.log("CSV:", CSV_OUTPUT);
        console.log("JSON:", JSON_OUTPUT);
        console.log("-------------");

        resolve();
      });
  });
}

(async () => {
  const files = fs.readdirSync(INPUT_DIR).filter(f => f.endsWith(".csv"));

  if (files.length === 0) {
    console.log("No CSV files found in input folder.");
    return;
  }

  console.log("Found CSV files:", files);

  for (const file of files) {
    await processFile(file);
  }

  console.log("\n🎉 All CSV files processed!");
})();
