import { pax2pay } from "../index"

describe("Settlement.Amount", () => {
	it("add", () => {
		expect(
			pax2pay.Settlement.Amount.add(
				"GBP",
				{ net: 10, fee: { other: 2, scheme: 0.1 } },
				{ net: 5, fee: { other: 1, scheme: 0.2 } }
			)
		).toEqual({ net: 15, fee: { other: 3, scheme: 0.3 } })
	})
	it("add without scheme fee", () => {
		expect(pax2pay.Settlement.Amount.add("GBP", { net: 10, fee: { other: 2 } }, { net: 5, fee: { other: 1 } })).toEqual(
			{
				net: 15,
				fee: { other: 3 },
			}
		)
	})
	it("add leaves the addendee untouched", () => {
		const addendee: pax2pay.Settlement.Amount = { net: 10, fee: { other: 2, scheme: 2 } }
		const addend: pax2pay.Settlement.Amount = { net: 5, fee: { other: 1, scheme: 3 } }
		pax2pay.Settlement.Amount.add("GBP", addendee, addend)
		expect(pax2pay.Settlement.Amount.add("GBP", addendee, addend)).toEqual({ net: 15, fee: { other: 3, scheme: 5 } })
		expect(addendee).toEqual({ net: 10, fee: { other: 2, scheme: 2 } })
	})
})
