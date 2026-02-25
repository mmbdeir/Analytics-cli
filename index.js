#!/usr/bin/env node
/*
node index.js <function> <arguments...>
*/
import path from "path";
import os from "os";
import fs from "fs";

async function main() {
  const [command, ...args] = process.argv.slice(2);
  const appData =
    process.env.APPDATA || path.join(os.homedir(), "AppData", "Roaming");
  const dir = path.join(appData, "analytics-cli");
  const configFile = path.join(dir, "config.json");

  let token = null;
  if (fs.existsSync(configFile))
    token = JSON.parse(fs.readFileSync(configFile)).token;

  if (command === "create-user")
    fetch(
      `https://analytics-backend-2h8r.onrender.com/createUser/${args[0]}/${args[1]}`,
      { method: "POST", headers: { Authorization: `Bearer ${token}` } },
    )
      .then(async (res) => {
        const data = await res.json();
        if (!res.ok) {
          throw new Error(`Error: ${data.error}`);
        }
        return data;
      })
      .then(() => login())
      .catch((err) => {
        console.log(`${err.message}`);
      });
  else if (command === "create-website")
    if (token) {
      fetch(
        `https://analytics-backend-2h8r.onrender.com/createWebsite/${args[0]}`,
        { method: "POST", headers: { Authorization: `Bearer ${token}` } },
      )
        .then(async (res) => {
          const data = await res.json();
          if (!res.ok) {
            throw new Error(data.error);
          }
          console.log(
            `Copy this into the header your main html page:
            <script
              src="https://website-analytics-tracker.onrender.com/bundle.js"
              data-site-id="${data.id}"
            ></script>`,
          );
        })
        .catch((err) => {
          console.log(`Error: ${err.message}`);
        });
    } else console.log("Please log into an account first.");
  // Test to see if It works if I put wrong argument count
  else if (command === "login") login();
  else {
    console.log("Type it correctly next time or function doesn't exist.");
  }

  function login() {
    fetch(
      `https://analytics-backend-2h8r.onrender.com/login/${args[0]}/${args[1]}`,
      { method: "POST" },
    )
      .then(async (res) => {
        const data = await res.json();
        if (!res.ok) {
          throw new Error(data.error);
        }
        const appData =
          process.env.APPDATA || path.join(os.homedir(), "AppData", "Roaming");
        const dir = path.join(appData, "analytics-cli");
        fs.mkdirSync(dir, { recursive: true });
        const configFile = path.join(dir, "config.json");
        fs.writeFileSync(
          configFile,
          JSON.stringify({ token: data.token }, null, 2),
        );
      })
      .catch((err) => {
        console.log(`Error: ${err.message}`);
      });
  }
}

main();
