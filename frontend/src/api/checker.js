import axios from "axios";

const client = axios.create({
  baseURL: "/api",
  headers: {
    "Content-Type": "application/json",
  },
});

export async function checkText(text) {
  const response = await client.post("/check/text", { text });
  return response.data;
}

export async function checkFile(file) {
  const formData = new FormData();
  formData.append("file", file);
  const response = await client.post("/check/file", formData, {
    headers: { "Content-Type": "multipart/form-data" },
  });
  return response.data;
}

export async function getDictionary() {
  const response = await client.get("/dictionary");
  return response.data;
}

export async function addDictionaryWord(word) {
  const response = await client.post("/dictionary", { word });
  return response.data;
}

export async function deleteDictionaryWord(word) {
  const response = await client.delete(`/dictionary/${encodeURIComponent(word)}`);
  return response.data;
}
