import { getPayload } from "payload";
import config from '@payload-config'

const getPayloadClient = async () => {
  return await getPayload({ config })
}

export const getAllServices = async () => {
  const payload = await getPayload({ config });
}

export const getOneService = async () => {
  const payload = await getPayload({ config });
}