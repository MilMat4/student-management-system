import axios from 'axios'

const client = axios.create({
  baseURL: import.meta.env.VITE_API_URL || '/api',
  headers: { 'Content-Type': 'application/json' },
})

export const api = {
  list: async (resource) => (await client.get(`/${resource}`)).data.map((item) => ({ ...item })),
  create: async (resource, payload) => (await client.post(`/${resource}`, payload)).data,
  update: async (resource, id, payload) => (await client.put(`/${resource}/${id}`, payload)).data,
  remove: async (resource, id) => (await client.delete(`/${resource}/${id}`)).data,
}
