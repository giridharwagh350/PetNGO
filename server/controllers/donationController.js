import Donation from "../models/Donation.js";

export const createDonation = async (req, res) => {
  const donation = await Donation.create({
    user: req.user.id,
    amount: req.body.amount,
    status: "Success",
  });

  res.json(donation);
};