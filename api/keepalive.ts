// Private scheduled function (see vercel.json "schedules"): touches Redis once a
// day so the free Upstash database never counts as inactive and gets archived.
import { handleSchedule } from "@vercel/schedules"
import { createClient } from "redis"

export const POST = handleSchedule(async (metadata) => {
  const url = process.env.REDIS_URL ?? process.env.KV_URL
  if (!url) throw new Error("REDIS_URL/KV_URL not set")

  const client = createClient({ url })
  await client.connect()
  try {
    await client.set("backbeat:keepalive", metadata.scheduledAt.toISOString(), { EX: 60 * 60 * 24 * 7 })
  } finally {
    await client.quit()
  }
})
