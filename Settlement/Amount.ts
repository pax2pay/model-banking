import { isoly } from "isoly"
import { isly } from "isly"
import * as zod from "zod"

export type Amount = {
	net: number
	fee: {
		other: number
		scheme?: number
	}
}
export namespace Amount {
	export const type = isly.object<Amount>({
		net: isly.number(),
		fee: isly.object<Amount["fee"]>({ other: isly.number(), scheme: isly.number().optional() }),
	})
	export const typeZod: zod.ZodType<Amount> = zod
		.object({ net: zod.number(), fee: zod.object({ other: zod.number(), scheme: zod.number().optional() }) })
		.meta({ id: "Settlement.Amount" })
	export function sum(currency: isoly.Currency, amount: Amount | undefined): number {
		return isoly.Currency.add(currency, amount?.net ?? 0, amount?.fee.other ?? 0)
	}
	export function add(currency: isoly.Currency, addendee: Amount, addend: Partial<Amount>): Amount {
		const result = { ...addendee, fee: { ...addendee.fee } }
		result.net = isoly.Currency.add(currency, result.net, addend.net ?? 0)
		result.fee.other = isoly.Currency.add(currency, result.fee.other, addend.fee?.other ?? 0)
		if (result.fee.scheme != undefined || addend.fee?.scheme != undefined) {
			result.fee.scheme = isoly.Currency.add(currency, result.fee.scheme ?? 0, addend.fee?.scheme ?? 0)
		}
		return result
	}
}
