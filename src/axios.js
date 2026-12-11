import axios from "axios";

// सगळ्या API कॉल्ससाठी एकच instance. URL फक्त इथे लिहायचा.
const api = axios.create({
  baseURL: "http://localhost:3000",
  headers: { "Content-Type": "application/json" },
});

export default api;