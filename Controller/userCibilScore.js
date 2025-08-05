import CibilScore from "../Model/userCibilScore.js";

// ✅ Add Cibil Score
export const addCibilScore = async (req, res) => {
  try {
    const { userId, cibilScore } = req.body;

    const newScore = await CibilScore.create({ userId, cibilScore });

    res.status(201).json({ message: "Cibil Score added successfully", data: newScore });
  } catch (error) {
    if (error.code === 11000) {
      return res.status(400).json({ message: "Cibil Score already exists for this user" });
    }
    res.status(500).json({ message: error.message });
  }
};

// ✅ Update Cibil Score
export const updateCibilScore = async (req, res) => {
  try {
    const { userId, cibilScore } = req.body;

    const updatedScore = await CibilScore.findOneAndUpdate(
      { userId },
      { cibilScore },
      { new: true } // return updated doc
    );

    if (!updatedScore) {
      return res.status(404).json({ message: "Cibil Score not found for this user" });
    }

    res.json({ message: "Cibil Score updated successfully", data: updatedScore });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// ✅ Get Cibil Score with user details
export const getCibilScore = async (req, res) => {
  try {
    const { userId } = req.params;

    const score = await CibilScore.findOne({ userId }).populate("userId", "name email");

    if (!score) {
      return res.status(404).json({ message: "Cibil Score not found" });
    }

    res.json({ data: score });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};
