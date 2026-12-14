/**
 * Thư viện động tác Vận động (PRD-001) — dữ liệu + hình học hình người nét mảnh (hàm thuần, có test).
 *
 * Mỗi động tác = 2 tư thế A ↔ B ghi bằng GÓC KHỚP (độ, hệ màn hình: 0 = sang phải, 90 = xuống, -90 = lên; hình nhìn
 * nghiêng quay mặt sang TRÁI nên "phía trước" = 180). Tính tọa độ bằng động học thuận từ hông với độ dài xương cố
 * định (`BONE`) → mọi hình cùng tỉ lệ, không thể vẽ sai độ dài; thêm động tác = thêm dữ liệu.
 * Đặt hình: tư thế B dịch ngang để khớp `anchor` (bàn chân / gối / hông đứng yên khi chuyển tư thế), mỗi tư thế hạ cho
 * điểm thấp nhất chạm sàn, rồi canh giữa khung. Component vẽ: components/MoveFigure.tsx.
 *
 * Chữ hướng dẫn mình tự viết (không chép openGym / nguồn khác — PRD-001 mục 7). Không chẩn đoán, không hứa kết quả.
 * Tài liệu: docs/features/van-dong.md.
 */

export type MoveGroup = 'abs' | 'legs' | 'stretch'

export const GROUPS: Record<MoveGroup, string> = { abs: 'Bụng', legs: 'Chân · mông', stretch: 'Giãn cơ' }

/** Đoạn có thể tô màu nhấn (cơ đang làm việc). Hậu tố F = tay / chân phía xa. */
export type Segment =
  | 'torso'
  | 'neck'
  | 'thigh'
  | 'shin'
  | 'upper'
  | 'fore'
  | 'thighF'
  | 'shinF'
  | 'upperF'
  | 'foreF'

/** Một tư thế: góc từng xương (độ). Thiếu góc phía xa → bằng phía gần. */
export interface Pose {
  torso: number
  neck?: number
  /** Độ cong lưng (đơn vị khung hình, + = phía lưng) — mèo – bò */
  arch?: number
  thigh: number
  shin: number
  foot: number
  upper: number
  fore: number
  /** Bàn tay (chỉ tay gần) — giãn cổ tay */
  hand?: number
  thighF?: number
  shinF?: number
  footF?: number
  upperF?: number
  foreF?: number
}

type JointName = 'H' | 'S' | 'K' | 'A' | 'T' | 'Kf' | 'Af' | 'Tf' | 'E' | 'W' | 'Ef' | 'Wf'

export interface Move {
  id: string
  name: string
  group: MoveGroup
  /** Tính theo số lần hay giữ theo giây */
  unit: 'reps' | 'sec'
  /** Số lần / số giây mỗi hiệp (mỗi bên nếu perSide) */
  dose: number
  sets: number
  perSide?: boolean
  /** Thay chữ liều tự sinh (VD "10 lần, đổi bên liên tục") */
  doseText?: string
  /** 'front' = nhìn chính diện (tay / chân hai bên tách trái phải) */
  view?: 'side' | 'front'
  /** Khớp đứng yên khi chuyển A ↔ B */
  anchor: JointName
  accent: Segment[]
  /** Nét đứt gióng vai – cổ chân (giữ thẳng) */
  guide?: boolean
  wall?: 'front' | 'back'
  /** Giây cho một lượt A → B → A */
  dur: number
  a: Pose
  b: Pose
  how: [string, string, string]
  wrong: [string, string]
  /** Bản dễ hơn / lưu ý riêng */
  easy?: string
}

/** Độ dài xương (đơn vị khung hình) */
export const BONE = { torso: 30, neck: 11, thigh: 22, shin: 20, foot: 9, upper: 16, fore: 14, hand: 6 } as const
export const HEAD_R = 7
/** Tâm nét chạm sàn; vạch sàn vẽ ở FLOOR_Y + 3 */
export const FLOOR_Y = 102.5
/** Hình nhìn nghiêng: tay / chân phía xa lệch sang phải chừng này để thấy cả hai */
const FAR_DX = 3

const STAND: Pose = { torso: -90, neck: -90, thigh: 90, shin: 90, foot: 180, upper: 90, fore: 90 }
/** Đứng chính diện: chân hơi dạng, tay thả hai bên */
const FRONT: Pose = {
  torso: -90,
  neck: -90,
  thigh: 95,
  shin: 92,
  foot: 180,
  thighF: 85,
  shinF: 88,
  footF: 0,
  upper: 100,
  fore: 95,
  upperF: 80,
  foreF: 85,
}

export const MOVES: Move[] = [
  // ---------- Bụng ----------
  {
    id: 'crunch',
    name: 'Gập bụng',
    group: 'abs',
    unit: 'reps',
    dose: 12,
    sets: 3,
    anchor: 'H',
    accent: ['torso'],
    dur: 2.4,
    a: { torso: 180, neck: 188, thigh: -50, shin: 60, foot: 0, upper: 2, fore: 0 },
    b: { torso: 205, neck: 215, thigh: -50, shin: 60, foot: 0, upper: -12, fore: -12 },
    how: [
      'Nằm ngửa, gối co, bàn chân đặt sàn.',
      'Thở ra, cuộn vai khỏi sàn bằng cơ bụng — lưng dưới vẫn chạm sàn.',
      'Hít vào, hạ chậm về.',
    ],
    wrong: ['Kéo cổ bằng tay.', 'Bật người lên bằng đà.'],
  },
  {
    id: 'plank',
    name: 'Plank cẳng tay',
    group: 'abs',
    unit: 'sec',
    dose: 30,
    sets: 3,
    anchor: 'T',
    accent: ['torso'],
    guide: true,
    dur: 4,
    a: { torso: 188, neck: 190, thigh: 8, shin: 8, foot: 100, upper: 90, fore: 180 },
    b: { torso: 187, neck: 189, thigh: 7, shin: 9, foot: 100, upper: 90, fore: 180 },
    how: [
      'Khuỷu tay ngay dưới vai, cẳng tay đặt sàn.',
      'Siết bụng, mông — đầu, lưng, gót một đường thẳng.',
      'Thở đều, không nín thở.',
    ],
    wrong: ['Võng lưng, hông chùng xuống.', 'Đẩy mông quá cao.'],
    easy: 'Dễ hơn: chống gối thay vì mũi chân.',
  },
  {
    id: 'side-plank',
    name: 'Plank nghiêng',
    group: 'abs',
    unit: 'sec',
    dose: 20,
    sets: 2,
    perSide: true,
    anchor: 'T',
    accent: ['torso'],
    dur: 4,
    a: { torso: 188, neck: 190, thigh: 8, shin: 8, foot: 100, upper: -90, fore: -90, upperF: 90, foreF: 180 },
    b: { torso: 189, neck: 191, thigh: 9, shin: 8, foot: 100, upper: -92, fore: -92, upperF: 90, foreF: 180 },
    how: [
      'Nằm nghiêng, khuỷu tay ngay dưới vai, hai chân chồng lên nhau.',
      'Nâng hông lên — đầu, hông, gót một đường thẳng.',
      'Giữ, thở đều; đổi bên.',
    ],
    wrong: ['Hông chùng xuống.', 'Vai rụt lên sát tai.'],
    easy: 'Dễ hơn: co gối dưới, chống gối.',
  },
  {
    id: 'leg-raise',
    name: 'Nâng chân nằm',
    group: 'abs',
    unit: 'reps',
    dose: 10,
    sets: 3,
    anchor: 'H',
    accent: ['torso'],
    dur: 3,
    a: { torso: 180, neck: 188, thigh: -4, shin: -4, foot: -90, upper: 0, fore: 0 },
    b: { torso: 180, neck: 188, thigh: -80, shin: -80, foot: -170, upper: 0, fore: 0 },
    how: [
      'Nằm ngửa, hai tay dọc thân, chân duỗi thẳng.',
      'Siết bụng, nâng hai chân lên tới khi vuông góc với sàn.',
      'Hạ chậm, gót không chạm sàn rồi nâng tiếp.',
    ],
    wrong: ['Lưng dưới cong khỏi sàn.', 'Hạ chân quá nhanh.'],
    easy: 'Dễ hơn: co gối 90° khi nâng.',
  },
  {
    id: 'dead-bug',
    name: 'Dead bug',
    group: 'abs',
    unit: 'reps',
    dose: 10,
    sets: 3,
    doseText: '10 lần (đổi bên liên tục) × 3 hiệp',
    anchor: 'H',
    accent: ['torso'],
    dur: 3,
    a: { torso: 180, neck: 188, thigh: -90, shin: 0, foot: -90, upper: -90, fore: -90 },
    b: {
      torso: 180,
      neck: 188,
      thigh: -90,
      shin: 0,
      foot: -90,
      upper: -165,
      fore: -170,
      upperF: -90,
      foreF: -90,
      thighF: -8,
      shinF: -8,
      footF: -90,
    },
    how: [
      'Nằm ngửa, tay thẳng lên trần, gối co 90° như ngồi ghế.',
      'Ép lưng dưới xuống sàn, duỗi một tay ra sau đầu và chân bên kia ra trước.',
      'Về giữa, đổi bên.',
    ],
    wrong: ['Lưng dưới bật khỏi sàn.', 'Làm nhanh, nín thở.'],
  },
  {
    id: 'bird-dog',
    name: 'Bird-dog',
    group: 'abs',
    unit: 'reps',
    dose: 8,
    sets: 2,
    perSide: true,
    anchor: 'K',
    accent: ['torso'],
    dur: 3.6,
    a: { torso: 195, neck: 200, thigh: 90, shin: 0, foot: 0, upper: 90, fore: 90 },
    b: {
      torso: 195,
      neck: 192,
      thigh: 90,
      shin: 0,
      foot: 0,
      upper: 182,
      fore: 182,
      upperF: 90,
      foreF: 90,
      thighF: 2,
      shinF: 2,
      footF: 0,
    },
    how: [
      'Quỳ bốn điểm: tay dưới vai, gối dưới hông.',
      'Duỗi một tay ra trước và chân bên kia ra sau, ngang thân.',
      'Giữ 2 giây, về chậm, đổi bên.',
    ],
    wrong: ['Xoay hông, nghiêng người.', 'Ngửa cổ, võng lưng.'],
  },
  {
    id: 'mountain-climber',
    name: 'Leo núi',
    group: 'abs',
    unit: 'sec',
    dose: 30,
    sets: 3,
    anchor: 'Tf',
    accent: ['torso', 'thigh'],
    dur: 1.2,
    a: { torso: 199, neck: 200, thigh: 19, shin: 19, foot: 100, upper: 90, fore: 90 },
    b: {
      torso: 199,
      neck: 200,
      thigh: 150,
      shin: 70,
      foot: 150,
      upper: 90,
      fore: 90,
      thighF: 19,
      shinF: 19,
      footF: 100,
    },
    how: [
      'Tư thế chống đẩy, tay ngay dưới vai.',
      'Kéo lần lượt từng gối về phía ngực.',
      'Giữ hông thấp, nhịp đều.',
    ],
    wrong: ['Đẩy mông cao.', 'Vai lệch ra trước tay.'],
    easy: 'Dễ hơn: làm chậm, bước từng chân.',
  },
  {
    id: 'bicycle',
    name: 'Đạp xe nằm',
    group: 'abs',
    unit: 'reps',
    dose: 16,
    sets: 3,
    doseText: '16 lần (đổi bên liên tục) × 3 hiệp',
    anchor: 'H',
    accent: ['torso'],
    dur: 1.8,
    a: {
      torso: 205,
      neck: 212,
      thigh: -15,
      shin: -15,
      foot: -60,
      thighF: -70,
      shinF: 10,
      footF: -80,
      upper: -130,
      fore: 100,
    },
    b: {
      torso: 202,
      neck: 210,
      thigh: -70,
      shin: 10,
      foot: -80,
      thighF: -15,
      shinF: -15,
      footF: -60,
      upper: -130,
      fore: 100,
    },
    how: [
      'Nằm ngửa, tay chạm nhẹ sau tai, nâng vai khỏi sàn.',
      'Co một gối về ngực, xoay vai bên kia về phía gối đó, chân còn lại duỗi.',
      'Đổi bên đều nhịp như đạp xe.',
    ],
    wrong: ['Kéo cổ bằng tay.', 'Chỉ đánh khuỷu tay, không xoay thân.'],
  },

  // ---------- Chân · mông · toàn thân ----------
  {
    id: 'squat',
    name: 'Squat',
    group: 'legs',
    unit: 'reps',
    dose: 12,
    sets: 3,
    anchor: 'T',
    accent: ['thigh'],
    dur: 3,
    a: { ...STAND, upper: 180, fore: 180 },
    b: { torso: -125, neck: -130, thigh: 165, shin: 70, foot: 180, upper: 180, fore: 180 },
    how: [
      'Đứng rộng bằng vai, mũi chân hơi mở.',
      'Đẩy hông ra sau như ngồi ghế, gối theo hướng mũi chân.',
      'Đạp gót đứng lên, siết mông.',
    ],
    wrong: ['Gối chụm vào trong.', 'Nhấc gót, dồn lên mũi chân.'],
    easy: 'Dễ hơn: ngồi xuống ghế rồi đứng lên.',
  },
  {
    id: 'lunge',
    name: 'Lunge',
    group: 'legs',
    unit: 'reps',
    dose: 10,
    sets: 2,
    perSide: true,
    anchor: 'T',
    accent: ['thigh', 'thighF'],
    dur: 3,
    a: { torso: -90, neck: -90, thigh: 105, shin: 80, foot: 180, thighF: 75, shinF: 100, footF: 180, upper: 95, fore: 95 },
    b: { torso: -90, neck: -90, thigh: 175, shin: 90, foot: 180, thighF: 80, shinF: 10, footF: 70, upper: 95, fore: 95 },
    how: [
      'Đứng thẳng, bước một chân dài ra trước.',
      'Hạ người tới khi hai gối gần vuông, gối sau gần chạm sàn.',
      'Đạp gót chân trước đứng lên, đổi chân.',
    ],
    wrong: ['Gối trước vượt quá mũi chân.', 'Thân đổ về trước.'],
    easy: 'Dễ hơn: vịn ghế, hạ ít.',
  },
  {
    id: 'glute-bridge',
    name: 'Nâng hông',
    group: 'legs',
    unit: 'reps',
    dose: 12,
    sets: 3,
    anchor: 'S',
    accent: ['thigh'],
    dur: 3,
    a: { torso: 180, neck: 188, thigh: -50, shin: 60, foot: 0, upper: 0, fore: 0 },
    b: { torso: 155, neck: 185, thigh: -20, shin: 70, foot: 0, upper: 0, fore: 0 },
    how: [
      'Nằm ngửa, gối co, bàn chân đặt sàn gần mông.',
      'Siết mông, đẩy hông lên tới khi vai – hông – gối thẳng.',
      'Giữ 1 giây, hạ chậm.',
    ],
    wrong: ['Ưỡn lưng thay vì siết mông.', 'Đẩy bằng mũi chân.'],
  },
  {
    id: 'wall-sit',
    name: 'Ngồi tựa tường',
    group: 'legs',
    unit: 'sec',
    dose: 30,
    sets: 3,
    anchor: 'T',
    accent: ['thigh'],
    wall: 'back',
    dur: 4,
    a: { torso: -90, neck: -90, thigh: 180, shin: 90, foot: 180, upper: 140, fore: 180 },
    b: { torso: -90, neck: -92, thigh: 180, shin: 90, foot: 180, upper: 138, fore: 180 },
    how: [
      'Tựa lưng vào tường, bước chân ra trước.',
      'Trượt xuống tới khi đùi gần song song sàn, gối trên cổ chân.',
      'Giữ, thở đều.',
    ],
    wrong: ['Gối vượt mũi chân.', 'Dùng tay chống đùi.'],
    easy: 'Dễ hơn: ngồi cao hơn.',
  },
  {
    id: 'calf-raise',
    name: 'Nhón gót',
    group: 'legs',
    unit: 'reps',
    dose: 15,
    sets: 3,
    anchor: 'T',
    accent: ['shin'],
    dur: 2.4,
    a: { ...STAND },
    b: { ...STAND, foot: 125 },
    how: ['Đứng thẳng, vịn nhẹ tường / ghế nếu cần.', 'Nhón gót lên cao nhất.', 'Hạ chậm.'],
    wrong: ['Nhón nhanh, bật nảy.', 'Đổ người về trước.'],
  },
  {
    id: 'jumping-jack',
    name: 'Bật nhảy dang tay',
    group: 'legs',
    unit: 'sec',
    dose: 30,
    sets: 3,
    view: 'front',
    anchor: 'H',
    accent: ['thigh', 'thighF'],
    dur: 1,
    a: { ...FRONT },
    b: {
      ...FRONT,
      thigh: 112,
      shin: 108,
      thighF: 68,
      shinF: 72,
      upper: -120,
      fore: -100,
      upperF: -60,
      foreF: -80,
    },
    how: ['Đứng thẳng, tay dọc thân.', 'Bật nhẹ, dang chân và đưa tay lên cao.', 'Bật về tư thế đầu, nhịp đều.'],
    wrong: ['Tiếp đất bằng gót, gối thẳng cứng.', 'Nín thở.'],
    easy: 'Dễ hơn: bước sang ngang thay vì bật (ít va đập).',
  },
  {
    id: 'knee-pushup',
    name: 'Chống đẩy gối',
    group: 'legs',
    unit: 'reps',
    dose: 10,
    sets: 3,
    anchor: 'K',
    accent: ['upper'],
    dur: 2.6,
    a: { torso: 215, neck: 215, thigh: 35, shin: -30, foot: -30, upper: 90, fore: 90 },
    b: { torso: 197, neck: 197, thigh: 17, shin: -30, foot: -30, upper: 30, fore: 150 },
    how: [
      'Chống tay rộng hơn vai, quỳ gối — vai, hông, gối một đường.',
      'Hạ ngực xuống gần sàn, khuỷu tay hơi khép.',
      'Đẩy lên.',
    ],
    wrong: ['Võng hông.', 'Khuỷu tay bung ngang.'],
    easy: 'Đau cổ tay: chống nắm tay hoặc chống tay lên bàn.',
  },
  {
    id: 'pushup',
    name: 'Chống đẩy',
    group: 'legs',
    unit: 'reps',
    dose: 8,
    sets: 3,
    anchor: 'T',
    accent: ['upper'],
    dur: 2.6,
    a: { torso: 199, neck: 200, thigh: 19, shin: 19, foot: 100, upper: 90, fore: 90 },
    b: { torso: 186, neck: 187, thigh: 6, shin: 6, foot: 95, upper: 30, fore: 150 },
    how: [
      'Chống tay rộng hơn vai, thân thẳng từ đầu tới gót.',
      'Hạ ngực gần sàn, khuỷu tay chếch khoảng 45°.',
      'Đẩy lên, siết bụng.',
    ],
    wrong: ['Võng lưng.', 'Chỉ gật đầu, không hạ ngực.'],
    easy: 'Dễ hơn: chống gối. Đau cổ tay: chống nắm tay.',
  },

  // ---------- Giãn cơ ----------
  {
    id: 'neck-tilt',
    name: 'Nghiêng cổ',
    group: 'stretch',
    unit: 'sec',
    dose: 20,
    sets: 1,
    perSide: true,
    view: 'front',
    anchor: 'H',
    accent: ['neck'],
    dur: 5,
    a: { ...FRONT },
    b: { ...FRONT, neck: -62 },
    how: ['Ngồi / đứng thẳng, vai thả lỏng.', 'Nghiêng đầu từ từ, tai về phía vai.', 'Giữ, thở đều, đổi bên.'],
    wrong: ['Nhún vai lên.', 'Giật mạnh đầu.'],
  },
  {
    id: 'shoulder-stretch',
    name: 'Kéo vai ngang ngực',
    group: 'stretch',
    unit: 'sec',
    dose: 20,
    sets: 1,
    perSide: true,
    view: 'front',
    anchor: 'H',
    accent: ['upper'],
    dur: 5,
    a: { ...FRONT, upper: 2, fore: 0, upperF: 62, foreF: 172 },
    b: { ...FRONT, upper: -4, fore: -4, upperF: 56, foreF: 176 },
    how: ['Đưa một tay ngang ngực.', 'Tay kia ôm khuỷu, kéo nhẹ về sát người.', 'Giữ, đổi bên.'],
    wrong: ['Xoay cả thân.', 'Kéo tới mức đau.'],
  },
  {
    id: 'cat-cow',
    name: 'Mèo – bò',
    group: 'stretch',
    unit: 'sec',
    dose: 40,
    sets: 1,
    anchor: 'K',
    accent: ['torso'],
    dur: 6,
    a: { torso: 195, neck: 218, arch: -4, thigh: 90, shin: 0, foot: 0, upper: 90, fore: 90 },
    b: { torso: 195, neck: 160, arch: 7, thigh: 90, shin: 0, foot: 0, upper: 90, fore: 90 },
    how: [
      'Quỳ bốn điểm: tay dưới vai, gối dưới hông.',
      'Hít vào: võng lưng, ngẩng nhẹ đầu (bò).',
      'Thở ra: cong lưng lên, cúi đầu (mèo) — lặp chậm theo hơi thở.',
    ],
    wrong: ['Làm nhanh.', 'Dồn lực vào cổ.'],
  },
  {
    id: 'forward-fold',
    name: 'Gập người trước',
    group: 'stretch',
    unit: 'sec',
    dose: 30,
    sets: 1,
    anchor: 'T',
    accent: ['thigh'],
    dur: 6,
    a: { ...STAND, upper: -95, fore: -95 },
    b: { ...STAND, torso: 118, neck: 122, upper: 95, fore: 95 },
    how: [
      'Đứng, chân rộng bằng hông, gối hơi chùng.',
      'Gập người từ hông, thả tay về phía sàn.',
      'Thả lỏng cổ, thở đều; cuộn từ từ đứng lên.',
    ],
    wrong: ['Khóa thẳng gối.', 'Nhún nảy.'],
  },
  {
    id: 'wrist-stretch',
    name: 'Giãn cổ tay',
    group: 'stretch',
    unit: 'sec',
    dose: 20,
    sets: 1,
    perSide: true,
    anchor: 'T',
    accent: ['fore'],
    dur: 5,
    a: { ...STAND, upper: 180, fore: 180, hand: 180, upperF: 95, foreF: 95 },
    b: { ...STAND, upper: 180, fore: 180, hand: -95, upperF: 95, foreF: 95 },
    how: [
      'Duỗi thẳng một tay ra trước, lòng bàn tay hướng ra.',
      'Tay kia kéo nhẹ các ngón về phía người.',
      'Giữ, rồi gập cổ tay xuống; đổi tay.',
    ],
    wrong: ['Kéo mạnh.', 'Gập khuỷu tay.'],
  },
  {
    id: 'hip-flexor',
    name: 'Giãn hông quỳ',
    group: 'stretch',
    unit: 'sec',
    dose: 30,
    sets: 1,
    perSide: true,
    anchor: 'T',
    accent: ['thighF'],
    dur: 5,
    a: { torso: -90, neck: -90, thigh: 160, shin: 85, foot: 180, thighF: 70, shinF: 5, footF: 0, upper: 95, fore: 95 },
    b: { torso: -90, neck: -90, thigh: 170, shin: 80, foot: 180, thighF: 55, shinF: 2, footF: 0, upper: 95, fore: 95 },
    how: [
      'Quỳ một gối, chân kia bước ra trước, gối vuông.',
      'Siết mông, đẩy hông về trước nhẹ nhàng.',
      'Thân thẳng, giữ, đổi bên.',
    ],
    wrong: ['Ưỡn lưng.', 'Gối trước vượt mũi chân.'],
    easy: 'Lót khăn dưới gối quỳ.',
  },
  {
    id: 'seated-twist',
    name: 'Xoay lưng ngồi',
    group: 'stretch',
    unit: 'sec',
    dose: 20,
    sets: 1,
    perSide: true,
    anchor: 'H',
    accent: ['torso'],
    dur: 5,
    a: { torso: -90, neck: -90, thigh: 180, shin: 180, foot: -90, upper: 100, fore: 120 },
    b: { torso: -90, neck: -55, thigh: 180, shin: 180, foot: -90, upper: 150, fore: 180, upperF: 45, foreF: 90 },
    how: [
      'Ngồi thẳng lưng (trên sàn hoặc ghế).',
      'Xoay thân về một bên, tay đặt lên gối / tựa ghế.',
      'Giữ, thở đều, đổi bên.',
    ],
    wrong: ['Gù lưng khi xoay.', 'Xoay giật.'],
  },
  {
    id: 'calf-stretch',
    name: 'Giãn bắp chân',
    group: 'stretch',
    unit: 'sec',
    dose: 30,
    sets: 1,
    perSide: true,
    anchor: 'Tf',
    accent: ['shinF'],
    wall: 'front',
    dur: 5,
    a: { torso: -100, neck: -100, thigh: 110, shin: 80, foot: 180, thighF: 68, shinF: 68, footF: 180, upper: 195, fore: 195 },
    b: { torso: -112, neck: -112, thigh: 118, shin: 75, foot: 180, thighF: 62, shinF: 62, footF: 180, upper: 200, fore: 200 },
    how: [
      'Chống tay vào tường, một chân bước ra sau.',
      'Gót chân sau ép xuống sàn, gối sau thẳng.',
      'Ngả người về tường tới khi căng bắp chân; giữ, đổi bên.',
    ],
    wrong: ['Nhấc gót sau.', 'Mũi chân sau xoay ra ngoài.'],
  },
]

const BY_ID = new Map(MOVES.map((m) => [m.id, m]))
export const findMove = (id: string) => BY_ID.get(id)

/** "12 lần × 3 hiệp" / "Giữ 20 giây mỗi bên × 2 hiệp" */
export function doseLabel(m: Move): string {
  if (m.doseText) return m.doseText
  const side = m.perSide ? ' mỗi bên' : ''
  const sets = m.sets > 1 ? ` × ${m.sets} hiệp` : ''
  return m.unit === 'reps' ? `${m.dose} lần${side}${sets}` : `Giữ ${m.dose} giây${side}${sets}`
}

// ---------- hình học ----------
export type Pt = [number, number]

const rad = (d: number) => (d * Math.PI) / 180
const go = (p: Pt, len: number, deg: number): Pt => [p[0] + len * Math.cos(rad(deg)), p[1] + len * Math.sin(rad(deg))]
const round = (p: Pt): Pt => [Math.round(p[0] * 10) / 10, Math.round(p[1] * 10) / 10]

/** Khớp của một tư thế, hông tại gốc (0, 0) */
export function joints(p: Pose, withHand: boolean): Record<JointName | 'M' | 'N' | 'Hd' | 'F', Pt> {
  const H: Pt = [0, 0]
  const S = go(H, BONE.torso, p.torso)
  // lưng cong: điểm giữa thân lệch vuông góc (+ = phía lưng)
  const mid: Pt = [(H[0] + S[0]) / 2, (H[1] + S[1]) / 2]
  const t = rad(p.torso)
  const M: Pt = [mid[0] - (p.arch ?? 0) * Math.sin(t), mid[1] + (p.arch ?? 0) * Math.cos(t)]
  const neck = p.neck ?? p.torso
  const N = go(S, BONE.neck - HEAD_R, neck)
  const Hd = go(S, BONE.neck, neck)
  const K = go(H, BONE.thigh, p.thigh)
  const A = go(K, BONE.shin, p.shin)
  const T = go(A, BONE.foot, p.foot)
  const Kf = go(H, BONE.thigh, p.thighF ?? p.thigh)
  const Af = go(Kf, BONE.shin, p.shinF ?? p.shin)
  const Tf = go(Af, BONE.foot, p.footF ?? p.foot)
  const E = go(S, BONE.upper, p.upper)
  const W = go(E, BONE.fore, p.fore)
  const F = withHand ? go(W, BONE.hand, p.hand ?? p.fore) : W
  const Ef = go(S, BONE.upper, p.upperF ?? p.upper)
  const Wf = go(Ef, BONE.fore, p.foreF ?? p.fore)
  return { H, S, M, N, Hd, K, A, T, Kf, Af, Tf, E, W, F, Ef, Wf }
}

/** Một khung hình đã đặt: các nét (cùng số điểm ở A và B để chuyển mượt) */
export interface Frame {
  farLeg: Pt[]
  farArm: Pt[]
  torso: Pt[]
  neck: Pt[]
  nearLeg: Pt[]
  nearArm: Pt[]
  head: Pt
  accent: { pts: Pt[]; far: boolean }[]
}

export interface Placed {
  a: Frame
  b: Frame
  viewBox: [number, number, number, number]
  /** Vạch sàn y */
  floor: number
  wall?: { x: number; top: number }
  guide?: [Pt, Pt]
}

const SEG: Record<Segment, [string, string, boolean]> = {
  torso: ['H', 'S', false],
  neck: ['S', 'N', false],
  thigh: ['H', 'K', false],
  shin: ['K', 'A', false],
  upper: ['S', 'E', false],
  fore: ['E', 'W', false],
  thighF: ['H', 'Kf', true],
  shinF: ['Kf', 'Af', true],
  upperF: ['S', 'Ef', true],
  foreF: ['Ef', 'Wf', true],
}

/** Đặt cả hai tư thế của động tác vào khung (xem đầu file). Kết quả cố định → tính một lần mỗi động tác. */
export function placeMove(m: Move): Placed {
  const withHand = m.a.hand !== undefined || m.b.hand !== undefined
  const side = m.view !== 'front'
  const ja = joints(m.a, withHand)
  const jb = joints(m.b, withHand)
  // điểm thấp nhất: khớp + đáy đầu (cho đầu tựa sàn khi nằm, trừ 3 để đầu "lún" nhẹ thay vì nhấc cả người)
  const lowest = (j: typeof ja) =>
    Math.max(...Object.entries(j).filter(([k]) => k !== 'Hd' && k !== 'M').map(([, p]) => p[1]), j.Hd[1] + HEAD_R - 3)
  const dxB = ja[m.anchor][0] - jb[m.anchor][0]
  const shift = (j: typeof ja, dx: number, dy: number) => {
    const out = {} as typeof ja
    for (const k of Object.keys(j) as (keyof typeof ja)[]) out[k] = [j[k][0] + dx, j[k][1] + dy]
    return out
  }
  const pa = shift(ja, 0, FLOOR_Y - lowest(ja))
  const pb = shift(jb, dxB, FLOOR_Y - lowest(jb))

  const far = (p: Pt): Pt => (side ? [p[0] + FAR_DX, p[1]] : p)
  const frame = (j: typeof pa): Frame => ({
    farLeg: [j.H, j.Kf, j.Af, j.Tf].map(far),
    farArm: [j.S, j.Ef, j.Wf].map(far),
    torso: [j.H, j.M, j.S],
    neck: [j.S, j.N],
    nearLeg: [j.H, j.K, j.A, j.T],
    nearArm: withHand ? [j.S, j.E, j.W, j.F] : [j.S, j.E, j.W],
    head: j.Hd,
    accent: m.accent.map((s) => {
      const [p, q, isFar] = SEG[s]
      const k = (n: string) => j[n as keyof typeof j]
      const pts = s === 'torso' ? [j.H, j.M, j.S] : [k(p), k(q)]
      return { pts: isFar ? pts.map(far) : pts, far: isFar }
    }),
  })
  const fa = frame(pa)
  const fb = frame(pb)

  // khung nhìn: bao cả hai tư thế, sàn ở đáy, tỉ lệ 3:2
  const all = [pa, pb].flatMap((j) => Object.values(j))
  const xs = all.map((p) => p[0])
  const ys = all.map((p) => p[1])
  const heads = [fa.head, fb.head]
  const minX = Math.min(...xs, ...heads.map((h) => h[0] - HEAD_R))
  const maxX = Math.max(...xs, ...heads.map((h) => h[0] + HEAD_R)) + (side ? FAR_DX : 0)
  const minY = Math.min(...ys, ...heads.map((h) => h[1] - HEAD_R))
  const floor = FLOOR_Y + 3
  const top = Math.min(minY - 8, floor + 6 - 110)
  const height = floor + 6 - top
  let width = Math.max(maxX - minX + 20, height * 1.5)
  let wall: Placed['wall']
  if (m.wall) {
    const wx =
      m.wall === 'back'
        ? Math.max(...[pa, pb].flatMap((j) => [j.H[0], j.S[0]])) + 5
        : Math.min(...[pa, pb].flatMap((j) => [j.W[0], j.Wf[0]])) - 3
    wall = { x: wx, top: top + 6 }
    width = Math.max(width, Math.abs(wx - (minX + maxX) / 2) * 2 + 16)
  }
  const cx = (minX + maxX) / 2
  const vb: Placed['viewBox'] = [cx - width / 2, top, width, height].map((v) => Math.round(v * 10) / 10) as Placed['viewBox']
  const r = (f: Frame): Frame => ({
    farLeg: f.farLeg.map(round),
    farArm: f.farArm.map(round),
    torso: f.torso.map(round),
    neck: f.neck.map(round),
    nearLeg: f.nearLeg.map(round),
    nearArm: f.nearArm.map(round),
    head: round(f.head),
    accent: f.accent.map((x) => ({ ...x, pts: x.pts.map(round) })),
  })
  return {
    a: r(fa),
    b: r(fb),
    viewBox: vb,
    floor,
    wall,
    guide: m.guide ? [round(pa.S), round(pa.A)] : undefined,
  }
}
