import serverless from "serverless-http";
import mongoose from "mongoose";

import app from "../../src/app.js";
import connectDB from "../../src/config/db.js";

const proxy = serverless(app);
let connectionPromise;

export const handler = async (event, context) => {
  context.callbackWaitsForEmptyEventLoop = false;

  try {
    if (mongoose.connection.readyState !== 1) {
      connectionPromise ??= connectDB().finally(() => {
        connectionPromise = undefined;
      });
      await connectionPromise;
    }

    return await proxy(event, context);
  } catch (error) {
    console.error("FindIt Netlify function failed:", error.message);
    return {
      statusCode: 503,
      headers: { "content-type": "application/json" },
      body: JSON.stringify({
        success: false,
        message: "FindIt API is unavailable. Check its Netlify environment variables."
      })
    };
  }
};
