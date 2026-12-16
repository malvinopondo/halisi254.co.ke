export type DeliveryRate = {
  id: string
  name: string
  amount: string
  currencyCode: string
  description: string
}

export const deliveryRates: DeliveryRate[] = [
  {
    id: 'kenya-flat-rate',
    name: 'Flat-rate delivery',
    amount: '500',
    currencyCode: 'KES',
    description: 'Flat delivery fee of KES 500',
  },
]

