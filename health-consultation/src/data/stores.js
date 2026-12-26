// 店舗の一覧。予約画面の選択肢と、本社情報の「店舗」に反映されます。
// address に番地まで入れると、予約画面と確認画面に表示されます。
export const storeBrand = 'Xcount Fitness'
export const stores = [
  { id: 'kumeda', name: '清水町久米田', address: '静岡県駿東郡清水町久米田59-1 ヨーロピアンいづみ101' },
  { id: 'fushimi', name: '清水町伏見', address: '静岡県駿東郡清水町伏見803-4 テナント3共' },
  { id: 'tamagawa', name: '清水町玉川', address: '静岡県駿東郡清水町玉川113-7' },
  { id: 'yoneyama', name: '沼津米山', address: '静岡県沼津市米山町' },
]
export const storeById = (id) => stores.find((s) => s.id === id)
