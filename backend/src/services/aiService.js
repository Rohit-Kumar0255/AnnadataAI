const axios = require("axios");
const fs = require("fs");
const env = require("../config/env");

/**
 * AnnadataAI Python AI Inference Service
 * Sends image data as Base64 so separate Render services
 * do not need to share a local filesystem.
 */
class AIService {
  constructor() {
    this.baseUrl = env.PYTHON_INFERENCE_URL;
  }

  /**
   * Check Python AI service health.
   */
  async checkHealth() {
    try {
      const response = await axios.get(`${this.baseUrl}/health`, {
        timeout: 10000,
      });

      return {
        online: true,
        data: response.data,
      };
    } catch (err) {
      return {
        online: false,
        error: `Python AI service unreachable at ${this.baseUrl}: ${err.message}`,
      };
    }
  }

  /**
   * Send image to Python service using Base64.
   * @param {string} localImagePath Uploaded image path on backend.
   */
  async predictImage(localImagePath) {
    try {
      if (!fs.existsSync(localImagePath)) {
        throw new Error(`Image file not found: ${localImagePath}`);
      }

      const imageBuffer = await fs.promises.readFile(localImagePath);

      if (!imageBuffer.length) {
        throw new Error("Uploaded image is empty.");
      }

      const imageBase64 = imageBuffer.toString("base64");

      const response = await axios.post(
        `${this.baseUrl}/predict`,
        {
          image_base64: imageBase64,
        },
        {
          headers: {
            "Content-Type": "application/json",
          },
          timeout: 120000,
          maxBodyLength: 10 * 1024 * 1024,
        },
      );

      return response.data;
    } catch (err) {
      if (err.response) {
        throw new Error(
          `AI service returned error ${err.response.status}: ${JSON.stringify(
            err.response.data,
          )}`,
        );
      }

      if (err.code === "ECONNABORTED") {
        throw new Error("AI prediction timed out. Please try again.");
      }

      if (err.request) {
        const connectionError = new Error(
          `Cannot connect to Python AI service at ${this.baseUrl}.`,
        );

        connectionError.statusCode = 503;
        throw connectionError;
      }

      throw new Error(`AI inference error: ${err.message}`);
    }
  }
}

module.exports = new AIService();
