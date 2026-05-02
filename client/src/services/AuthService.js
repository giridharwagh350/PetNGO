import axios from "axios";

export const loginUser = async (data) => {
  return await axios.post("http://localhost:5000/api/auth/login", data);
};