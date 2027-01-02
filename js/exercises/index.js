// Every built-in exercise. To add one: create its file, import it here and add it to the list.
// Order matters: generated plans pick from the top.
import x_bench from './chest/bench.js';
import x_machine_press from './chest/machine-press.js';
import x_db_floor_press from './chest/db-floor-press.js';
import x_pushup from './chest/pushup.js';
import x_incline_db from './chest/incline-db.js';
import x_lat_pulldown from './back/lat-pulldown.js';
import x_chest_row from './back/chest-row.js';
import x_db_row from './back/db-row.js';
import x_band_row from './back/band-row.js';
import x_ohp from './shoulders/ohp.js';
import x_lateral from './shoulders/lateral.js';
import x_face_pull from './shoulders/face-pull.js';
import x_squat from './legs/squat.js';
import x_leg_press from './legs/leg-press.js';
import x_goblet from './legs/goblet.js';
import x_split_squat from './legs/split-squat.js';
import x_sit_stand from './legs/sit-stand.js';
import x_rdl from './legs/rdl.js';
import x_db_rdl from './legs/db-rdl.js';
import x_glute_bridge from './legs/glute-bridge.js';
import x_leg_curl from './legs/leg-curl.js';
import x_calf from './legs/calf.js';
import x_curl from './arms/curl.js';
import x_cable_curl from './arms/cable-curl.js';
import x_pressdown from './arms/pressdown.js';
import x_db_extension from './arms/db-extension.js';
import x_deadbug from './core/deadbug.js';
import x_pallof from './core/pallof.js';
import x_plank from './core/plank.js';
import x_db_fly from './chest/db-fly.js';
import x_side_plank from './core/side-plank.js';
import x_db_bench from './chest/db-bench.js';
import x_close_grip_bench from './chest/close-grip-bench.js';
import x_incline_bb from './chest/incline-bb.js';
import x_incline_machine from './chest/incline-machine.js';
import x_close_pushup from './chest/close-pushup.js';
import x_wide_pushup from './chest/wide-pushup.js';
import x_front_squat from './legs/front-squat.js';
import x_bw_squat from './legs/bw-squat.js';
import x_smith_squat from './legs/smith-squat.js';
import x_single_leg_press from './legs/single-leg-press.js';
import x_reverse_lunge from './legs/reverse-lunge.js';
import x_db_lunge from './legs/db-lunge.js';
import x_deadlift from './legs/deadlift.js';
import x_good_morning from './legs/good-morning.js';
import x_band_good_morning from './legs/band-good-morning.js';
import x_pull_through from './legs/pull-through.js';
import x_db_ohp from './shoulders/db-ohp.js';
import x_arnold_press from './shoulders/arnold-press.js';
import x_machine_ohp from './shoulders/machine-ohp.js';
import x_band_ohp from './shoulders/band-ohp.js';
import x_close_pulldown from './back/close-pulldown.js';
import x_band_pulldown from './back/band-pulldown.js';
import x_cable_row from './back/cable-row.js';
import x_machine_row from './back/machine-row.js';
import x_band_face_pull from './shoulders/band-face-pull.js';
import x_cable_lateral from './shoulders/cable-lateral.js';
import x_machine_lateral from './shoulders/machine-lateral.js';
import x_band_lateral from './shoulders/band-lateral.js';
import x_bb_curl from './arms/bb-curl.js';
import x_hammer_curl from './arms/hammer-curl.js';
import x_band_curl from './arms/band-curl.js';
import x_rope_pressdown from './arms/rope-pressdown.js';
import x_band_pressdown from './arms/band-pressdown.js';
import x_cable_extension from './arms/cable-extension.js';
import x_band_extension from './arms/band-extension.js';
import x_db_calf from './legs/db-calf.js';
import x_machine_calf from './legs/machine-calf.js';
import x_pull_up from './back/pull-up.js';
import x_bb_row from './back/bb-row.js';
import x_hip_thrust from './legs/hip-thrust.js';
import x_leg_extension from './legs/leg-extension.js';
import x_bb_shrug from './shoulders/bb-shrug.js';
import x_db_shrug from './shoulders/db-shrug.js';
import x_db_front_raise from './shoulders/db-front-raise.js';
import x_cable_front_raise from './shoulders/cable-front-raise.js';
import x_band_pallof from './core/band-pallof.js';
import x_bench_paused from './chest/bench-paused.js';
import x_bench_slow_lowering from './chest/bench-slow-lowering.js';
import x_machine_press_paused from './chest/machine-press-paused.js';
import x_machine_press_slow_lowering from './chest/machine-press-slow-lowering.js';
import x_db_floor_press_paused from './chest/db-floor-press-paused.js';
import x_db_floor_press_slow_lowering from './chest/db-floor-press-slow-lowering.js';
import x_pushup_paused from './chest/pushup-paused.js';
import x_pushup_slow_lowering from './chest/pushup-slow-lowering.js';
import x_incline_db_paused from './chest/incline-db-paused.js';
import x_incline_db_slow_lowering from './chest/incline-db-slow-lowering.js';
import x_lat_pulldown_paused from './back/lat-pulldown-paused.js';
import x_lat_pulldown_slow_lowering from './back/lat-pulldown-slow-lowering.js';
import x_chest_row_paused from './back/chest-row-paused.js';
import x_chest_row_slow_lowering from './back/chest-row-slow-lowering.js';
import x_db_row_paused from './back/db-row-paused.js';
import x_db_row_slow_lowering from './back/db-row-slow-lowering.js';
import x_band_row_paused from './back/band-row-paused.js';
import x_band_row_slow_lowering from './back/band-row-slow-lowering.js';
import x_ohp_paused from './shoulders/ohp-paused.js';
import x_ohp_slow_lowering from './shoulders/ohp-slow-lowering.js';
import x_lateral_paused from './shoulders/lateral-paused.js';
import x_lateral_slow_lowering from './shoulders/lateral-slow-lowering.js';
import x_face_pull_paused from './shoulders/face-pull-paused.js';
import x_face_pull_slow_lowering from './shoulders/face-pull-slow-lowering.js';
import x_squat_paused from './legs/squat-paused.js';
import x_squat_slow_lowering from './legs/squat-slow-lowering.js';
import x_leg_press_paused from './legs/leg-press-paused.js';
import x_leg_press_slow_lowering from './legs/leg-press-slow-lowering.js';
import x_goblet_paused from './legs/goblet-paused.js';
import x_goblet_slow_lowering from './legs/goblet-slow-lowering.js';
import x_split_squat_paused from './legs/split-squat-paused.js';
import x_split_squat_slow_lowering from './legs/split-squat-slow-lowering.js';
import x_sit_stand_paused from './legs/sit-stand-paused.js';
import x_sit_stand_slow_lowering from './legs/sit-stand-slow-lowering.js';
import x_rdl_paused from './legs/rdl-paused.js';
import x_rdl_slow_lowering from './legs/rdl-slow-lowering.js';
import x_db_rdl_paused from './legs/db-rdl-paused.js';
import x_db_rdl_slow_lowering from './legs/db-rdl-slow-lowering.js';
import x_glute_bridge_paused from './legs/glute-bridge-paused.js';
import x_glute_bridge_slow_lowering from './legs/glute-bridge-slow-lowering.js';
import x_leg_curl_paused from './legs/leg-curl-paused.js';
import x_leg_curl_slow_lowering from './legs/leg-curl-slow-lowering.js';
import x_calf_paused from './legs/calf-paused.js';
import x_calf_slow_lowering from './legs/calf-slow-lowering.js';
import x_curl_paused from './arms/curl-paused.js';
import x_curl_slow_lowering from './arms/curl-slow-lowering.js';
import x_cable_curl_paused from './arms/cable-curl-paused.js';
import x_cable_curl_slow_lowering from './arms/cable-curl-slow-lowering.js';
import x_pressdown_paused from './arms/pressdown-paused.js';
import x_pressdown_slow_lowering from './arms/pressdown-slow-lowering.js';
import x_db_extension_paused from './arms/db-extension-paused.js';
import x_db_extension_slow_lowering from './arms/db-extension-slow-lowering.js';
import x_preacher_curl from './arms/preacher-curl.js';
import x_incline_curl from './arms/incline-curl.js';
import x_concentration_curl from './arms/concentration-curl.js';
import x_skull_crusher from './arms/skull-crusher.js';
import x_dip from './arms/dip.js';
import x_jm_press from './arms/jm-press.js';
import x_pin_press from './chest/pin-press.js';
import x_incline_fly from './chest/incline-fly.js';
import x_straight_arm_pulldown from './back/straight-arm-pulldown.js';
import x_t_bar_row from './back/t-bar-row.js';
import x_meadows_row from './back/meadows-row.js';
import x_seal_row from './back/seal-row.js';
import x_chin_up from './back/chin-up.js';
import x_deficit_deadlift from './legs/deficit-deadlift.js';
import x_sumo_deadlift from './legs/sumo-deadlift.js';
import x_nordic_curl from './legs/nordic-curl.js';
import x_bulgarian_split from './legs/bulgarian-split.js';
import x_pendulum_squat from './legs/pendulum-squat.js';
import x_belt_squat from './legs/belt-squat.js';
import x_cable_crunch from './core/cable-crunch.js';
import x_hanging_leg_raise from './core/hanging-leg-raise.js';
import x_bird_dog from './core/bird-dog.js';
import x_incline_pushup from './chest/incline-pushup.js';
import x_knee_pushup from './chest/knee-pushup.js';
import x_pec_deck from './chest/pec-deck.js';
import x_cable_crossover from './chest/cable-crossover.js';
import x_reverse_pec_deck from './shoulders/reverse-pec-deck.js';
import x_rear_delt_fly from './shoulders/rear-delt-fly.js';
import x_landmine_press from './shoulders/landmine-press.js';
import x_neutral_pulldown from './back/neutral-pulldown.js';
import x_neutral_cable_row from './back/neutral-cable-row.js';
import x_chest_db_row from './back/chest-db-row.js';
import x_smith_row from './back/smith-row.js';
import x_neutral_floor_press from './chest/neutral-floor-press.js';
import x_smith_bench from './chest/smith-bench.js';
import x_ez_curl from './arms/ez-curl.js';
import x_reverse_curl from './arms/reverse-curl.js';
import x_band_hammer_curl from './arms/band-hammer-curl.js';
import x_machine_preacher from './arms/machine-preacher.js';
import x_lying_leg_curl from './legs/lying-leg-curl.js';
import x_band_leg_curl from './legs/band-leg-curl.js';
import x_seated_calf from './legs/seated-calf.js';
import x_hip_abduction from './legs/hip-abduction.js';
import x_hip_adduction from './legs/hip-adduction.js';
import x_glute_kickback from './legs/glute-kickback.js';
import x_single_leg_rdl from './legs/single-leg-rdl.js';
import x_band_squat from './legs/band-squat.js';
import x_farmer_carry from './core/farmer-carry.js';
import x_suitcase_carry from './core/suitcase-carry.js';
import x_reverse_crunch from './core/reverse-crunch.js';
import x_band_bent_row from './back/band-bent-row.js';

export default [
  x_bench,
  x_machine_press,
  x_db_floor_press,
  x_pushup,
  x_incline_db,
  x_lat_pulldown,
  x_chest_row,
  x_db_row,
  x_band_row,
  x_ohp,
  x_lateral,
  x_face_pull,
  x_squat,
  x_leg_press,
  x_goblet,
  x_split_squat,
  x_sit_stand,
  x_rdl,
  x_db_rdl,
  x_glute_bridge,
  x_leg_curl,
  x_calf,
  x_curl,
  x_cable_curl,
  x_pressdown,
  x_db_extension,
  x_deadbug,
  x_pallof,
  x_plank,
  x_db_fly,
  x_side_plank,
  x_db_bench,
  x_close_grip_bench,
  x_incline_bb,
  x_incline_machine,
  x_close_pushup,
  x_wide_pushup,
  x_front_squat,
  x_bw_squat,
  x_smith_squat,
  x_single_leg_press,
  x_reverse_lunge,
  x_db_lunge,
  x_deadlift,
  x_good_morning,
  x_band_good_morning,
  x_pull_through,
  x_db_ohp,
  x_arnold_press,
  x_machine_ohp,
  x_band_ohp,
  x_close_pulldown,
  x_band_pulldown,
  x_cable_row,
  x_machine_row,
  x_band_face_pull,
  x_cable_lateral,
  x_machine_lateral,
  x_band_lateral,
  x_bb_curl,
  x_hammer_curl,
  x_band_curl,
  x_rope_pressdown,
  x_band_pressdown,
  x_cable_extension,
  x_band_extension,
  x_db_calf,
  x_machine_calf,
  x_pull_up,
  x_bb_row,
  x_hip_thrust,
  x_leg_extension,
  x_bb_shrug,
  x_db_shrug,
  x_db_front_raise,
  x_cable_front_raise,
  x_band_pallof,
  x_bench_paused,
  x_bench_slow_lowering,
  x_machine_press_paused,
  x_machine_press_slow_lowering,
  x_db_floor_press_paused,
  x_db_floor_press_slow_lowering,
  x_pushup_paused,
  x_pushup_slow_lowering,
  x_incline_db_paused,
  x_incline_db_slow_lowering,
  x_lat_pulldown_paused,
  x_lat_pulldown_slow_lowering,
  x_chest_row_paused,
  x_chest_row_slow_lowering,
  x_db_row_paused,
  x_db_row_slow_lowering,
  x_band_row_paused,
  x_band_row_slow_lowering,
  x_ohp_paused,
  x_ohp_slow_lowering,
  x_lateral_paused,
  x_lateral_slow_lowering,
  x_face_pull_paused,
  x_face_pull_slow_lowering,
  x_squat_paused,
  x_squat_slow_lowering,
  x_leg_press_paused,
  x_leg_press_slow_lowering,
  x_goblet_paused,
  x_goblet_slow_lowering,
  x_split_squat_paused,
  x_split_squat_slow_lowering,
  x_sit_stand_paused,
  x_sit_stand_slow_lowering,
  x_rdl_paused,
  x_rdl_slow_lowering,
  x_db_rdl_paused,
  x_db_rdl_slow_lowering,
  x_glute_bridge_paused,
  x_glute_bridge_slow_lowering,
  x_leg_curl_paused,
  x_leg_curl_slow_lowering,
  x_calf_paused,
  x_calf_slow_lowering,
  x_curl_paused,
  x_curl_slow_lowering,
  x_cable_curl_paused,
  x_cable_curl_slow_lowering,
  x_pressdown_paused,
  x_pressdown_slow_lowering,
  x_db_extension_paused,
  x_db_extension_slow_lowering,
  x_preacher_curl,
  x_incline_curl,
  x_concentration_curl,
  x_skull_crusher,
  x_dip,
  x_jm_press,
  x_pin_press,
  x_incline_fly,
  x_straight_arm_pulldown,
  x_t_bar_row,
  x_meadows_row,
  x_seal_row,
  x_chin_up,
  x_deficit_deadlift,
  x_sumo_deadlift,
  x_nordic_curl,
  x_bulgarian_split,
  x_pendulum_squat,
  x_belt_squat,
  x_cable_crunch,
  x_hanging_leg_raise,
  x_bird_dog,
  x_incline_pushup,
  x_knee_pushup,
  x_pec_deck,
  x_cable_crossover,
  x_reverse_pec_deck,
  x_rear_delt_fly,
  x_landmine_press,
  x_neutral_pulldown,
  x_neutral_cable_row,
  x_chest_db_row,
  x_smith_row,
  x_neutral_floor_press,
  x_smith_bench,
  x_ez_curl,
  x_reverse_curl,
  x_band_hammer_curl,
  x_machine_preacher,
  x_lying_leg_curl,
  x_band_leg_curl,
  x_seated_calf,
  x_hip_abduction,
  x_hip_adduction,
  x_glute_kickback,
  x_single_leg_rdl,
  x_band_squat,
  x_farmer_carry,
  x_suitcase_carry,
  x_reverse_crunch,
  x_band_bent_row
];
