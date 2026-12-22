import { gracely } from "gracely"
import { http } from "cloudly-http"
import { pax2pay } from "../../index"

export class Tpl {
	constructor(private readonly client: http.Client) {}

	async getQuarterly(
		realm: pax2pay.Realm,
		processor: string,
		[start, end]: [string?, string?],
		cursor?: string,
		limit?: number
	): Promise<string | gracely.Error> {
		const search =
			`?start=${start}&end=${end}` + `${cursor ? `&cursor=${cursor}` : ""}` + `${limit ? `&limit=${limit}` : ""}`
		return await this.client.get<string>(`/processor/${realm}-${processor}/report/quarterly${search}`)
	}
}
