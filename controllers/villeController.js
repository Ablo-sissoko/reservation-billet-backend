const { Ville } = require("../models");

exports.getAllVilles = async (req, res) => {
  try {
    const villes = await Ville.findAll({
      attributes: ["id", "nom"], // on ne renvoie que ce qui est utile pour ton <select>
      order: [["nom", "ASC"]],   // tri alphabétique optionnel
    });

    return res.status(200).json(villes);
  } catch (error) {
    console.error("Erreur getAllVilles:", error);
    return res.status(500).json({
      message: "Erreur lors de la récupération des villes",
      error: error.message,
    });
  }
};
