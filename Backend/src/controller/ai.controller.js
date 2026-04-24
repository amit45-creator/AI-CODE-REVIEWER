const aiService = require("../services/ai.service");

module.exports.getReview = async (req, res) => {
    try {
        const code = req.body.code;

        if (!code) {
            return res.status(400).json({ error: "Code is required for review." });
        }

        const response = await aiService(code);

        res.json({ review: response });

    } catch (error) {
        console.error("Controller Error:", error.message || error);
        return res.status(500).json({ 
            error: "Failed to generate code review. " + (error.message || "Internal server error.") 
        });
    }
};