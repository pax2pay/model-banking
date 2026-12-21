import { isoly } from "isoly"
import { isly } from "isly"
import * as zod from "zod"
import { Supplier } from "../Supplier"
import { Amount } from "./Amount"

export interface Total {
	expected: Amount
	outcome?: Amount
	collected?: Total.Collected
	settled?: Total.Settled
}
export namespace Total {
	export type Collected = { transactions: Collected.Transaction | Collected.Transaction[] }
	export namespace Collected {
		export type Transaction = { net: string; fee?: string; supplier?: Supplier }
		export namespace Transaction {
			export const type = isly.object<Transaction>({
				net: isly.string(),
				fee: isly.string().optional(),
				supplier: Supplier.type.optional(),
			})
			export const typeZod: zod.ZodType<Transaction> = zod.object({
				net: zod.string(),
				fee: zod.string().optional(),
				supplier: Supplier.typeZod.optional(),
			})
		}
		export const type = isly.object<Collected>({ transactions: isly.union(Transaction.type, Transaction.type.array()) })
		export const typeZod: zod.ZodType<Collected> = zod.object({
			transactions: zod.union([Transaction.typeZod, zod.array(Transaction.typeZod)]),
		})
	}
	export type Settled = { net: number; transactions: string[]; fee?: string }
	export const Settled = isly.object<Settled>({
		net: isly.number(),
		transactions: isly.string().array(),
		fee: isly.string().optional(),
	})
	export const SettledZod: zod.ZodType<Settled> = zod.object({
		net: zod.number(),
		transactions: zod.array(zod.string()),
		fee: zod.string().optional(),
	})
	export const type = isly.object<Total>({
		expected: Amount.type,
		outcome: Amount.type.optional(),
		collected: Collected.type.optional(),
		settled: Settled.optional(),
	})
	export const typeZod: zod.ZodType<Total> = zod
		.object({
			expected: Amount.typeZod,
			outcome: Amount.typeZod.optional(),
			collected: Collected.typeZod.optional(),
			settled: SettledZod.optional(),
		})
		.meta({ id: "Settlement.Total" })
	export function create(): Total {
		return { expected: { net: 0, fee: { other: 0 } } }
	}
	export function verify(currency: isoly.Currency, total: Total, type: "outcome" | "settled"): boolean {
		let result: boolean
		switch (type) {
			case "outcome":
				result = Amount.sum(currency, total.outcome) == Amount.sum(currency, total.expected)
				break
			case "settled":
				result = total.settled?.net == isoly.Currency.add(currency, total.expected.net, total.expected.fee.scheme ?? 0)
				break
		}
		return result
	}
	export function add(currency: isoly.Currency, addendee: Total, addend: Partial<Total>): Total {
		const result: Total = { ...addendee }
		addend.expected && (result.expected = Amount.add(currency, result.expected, addend.expected))
		if (result.outcome || addend.outcome) {
			result.outcome = Amount.add(currency, result.outcome ?? { net: 0, fee: { other: 0 } }, addend.outcome ?? {})
		}
		if (result.collected || addend.collected) {
			const transactions1 = Array.isArray(result.collected?.transactions)
				? result.collected.transactions
				: result.collected?.transactions
					? [result.collected.transactions]
					: []
			const transactions2 = Array.isArray(addend.collected?.transactions)
				? addend.collected.transactions
				: addend.collected?.transactions
					? [addend.collected.transactions]
					: []
			result.collected = { transactions: [...transactions1, ...transactions2] }
		}
		if (result.settled || addend.settled) {
			result.settled = {
				net: addend.settled?.net ?? result.settled?.net ?? 0,
				transactions: result.settled?.transactions ?? addend.settled?.transactions ?? [],
			}
		}
		return result
	}
}
