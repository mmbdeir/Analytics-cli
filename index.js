#!/usr/bin/env node
/*
node index.js <function> <arguments...>
*/
import path from "path";
import os from "os";
import fs from "fs";

async function main() {
  const [command, ...args] = process.argv.slice(2);
  if (command === "create-user")
    fetch(
      `https://analytics-backend-2h8r.onrender.com/createUser/${args[0]}/${args[1]}`,
      { method: "POST" }
    )
      .then(async (res) => {
        const data = await res.json();
        if (!res.ok) {
          throw new Error(`Error: ${data.error}`);
        }
      })
      .catch((err) => {
        console.log(`${err.message}`);
      });
  else if (command === "create-website")
    fetch(
      `https://analytics-backend-2h8r.onrender.com/createWebsite/${args[0]}`,
      { method: "POST" }
    )
      .then(async (res) => {
        const data = await res.json();
        if (!res.ok) {
          throw new Error(`Error: ${data.error}`);
        }
        login();
      })
      .catch((err) => {
        console.log(`${err.message}`);
      });
  // Test to see if It works if I put wrong argument count
  else if (command === "login")
    fetch(
      `https://analytics-backend-2h8r.onrender.com/login/${args[0]}/${args[1]}`,
      { method: "POST" }
    )
      .then(async (res) => {
        const data = await res.json();
        if (!res.ok) {
          throw new Error(data.error);
        }
        login(data);
      })
      .catch((err) => {
        console.log(`Error: ${err.message}`);
      });
  else {
    console.log("Type it correctly next time or function doesn't exist.");
  }
}

main();

function login(data) {
  console.log("Token: ", data.token);
  console.log("Valid credentials.");
  const appData =
    process.env.APPDATA || path.join(os.homedir(), "AppData", "Roaming");
  const dir = path.join(appData, "analytics-cli");
  fs.mkdirSync(dir, { recursive: true });
  const configFile = path.join(dir, "config.json");
  fs.writeFileSync(configFile, JSON.stringify({ token: data.token }, null, 2));
}
