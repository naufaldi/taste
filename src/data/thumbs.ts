export const THUMB_DIMENSIONS: Record<string, [number, number]> = {
  '/thumbs/t_60fps.jpg': [640, 336],
  '/thumbs/t_emil7.jpg': [640, 360],
  '/thumbs/t_emilsite.jpg': [640, 498],
  '/thumbs/t_emiltaste.jpg': [640, 360],
  '/thumbs/t_fontinlogo.jpg': [640, 383],
  '/thumbs/t_inspora.jpg': [640, 336],
  '/thumbs/t_landdding.jpg': [640, 336],
  '/thumbs/t_ledger.jpg': [640, 423],
  '/thumbs/t_linear.jpg': [640, 400],
  '/thumbs/t_motionsites.jpg': [640, 336],
  '/thumbs/t_recent.jpg': [640, 336],
};

export const thumbSizeFor = (thumb?: string): [number, number] => (
  thumb ? (THUMB_DIMENSIONS[thumb] ?? [640, 360]) : [640, 360]
);
