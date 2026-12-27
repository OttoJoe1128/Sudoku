-- Standard SQL. Final daily tables, one platform per report. The CLI validates and replaces DATASET_ID.
WITH raw AS (
 SELECT PARSE_DATE('%Y%m%d',event_date) AS day, event_timestamp AS ts,
  app_info.version AS app_version, user_pseudo_id AS player, event_name AS action_name,
  (SELECT value.string_value FROM UNNEST(event_params) WHERE key='attempt_id') AS attempt,
  (SELECT value.string_value FROM UNNEST(event_params) WHERE key='mode') AS mode,
  (SELECT value.string_value FROM UNNEST(event_params) WHERE key='variant') AS variant,
  (SELECT value.string_value FROM UNNEST(event_params) WHERE key='difficulty') AS difficulty,
  (SELECT value.int_value FROM UNNEST(event_params) WHERE key='level') AS lvl,
  (SELECT value.int_value FROM UNNEST(event_params) WHERE key='active_ms') AS active_ms,
  (SELECT value.int_value FROM UNNEST(event_params) WHERE key='local_hour') AS hr,
  (SELECT value.string_value FROM UNNEST(event_params) WHERE key='screen') AS surface,
  (SELECT value.string_value FROM UNNEST(event_params) WHERE key='placement') AS placement,
  (SELECT value.string_value FROM UNNEST(event_params) WHERE key='currency') AS currency,
  (SELECT value.int_value FROM UNNEST(event_params) WHERE key='micros') AS micros,
  (SELECT value.int_value FROM UNNEST(event_params) WHERE key='delta') AS delta,
  (SELECT value.string_value FROM UNNEST(event_params) WHERE key='technique') AS technique,
  (SELECT value.string_value FROM UNNEST(event_params) WHERE key='ability_id') AS ability,
  (SELECT value.string_value FROM UNNEST(event_params) WHERE key='relic_id') AS relic,
  (SELECT value.int_value FROM UNNEST(event_params) WHERE key='timer_sec') AS timer,
  (SELECT value.int_value FROM UNNEST(event_params) WHERE key='is_bot') AS bot,
  (SELECT value.int_value FROM UNNEST(event_params) WHERE key='lesson') AS lesson,
  (SELECT value.string_value FROM UNNEST(event_params) WHERE key='choice') AS choice,
  (SELECT value.string_value FROM UNNEST(event_params) WHERE key='result') AS outcome,
  (SELECT value.string_value FROM UNNEST(event_params) WHERE key='status') AS status_code,
  (SELECT value.string_value FROM UNNEST(event_params) WHERE key='action') AS clan_action,
  (SELECT value.int_value FROM UNNEST(event_params) WHERE key='value_ms') AS latency,
  (SELECT value.int_value FROM UNNEST(event_params) WHERE key='time_sec') AS seconds_played,
  (SELECT value.int_value FROM UNNEST(event_params) WHERE key='errors') AS mistakes,
  (SELECT value.int_value FROM UNNEST(event_params) WHERE key='hints_used') AS hints,
  (SELECT value.int_value FROM UNNEST(event_params) WHERE key='interval') AS ad_gap,
  (SELECT value.int_value FROM UNNEST(event_params) WHERE key='ga_session_id') AS session_id
 FROM `sudokumap.DATASET_ID.events_*`
 WHERE _TABLE_SUFFIX BETWEEN FORMAT_DATE('%Y%m%d', DATE_SUB(@until, INTERVAL 59 DAY)) AND FORMAT_DATE('%Y%m%d', @until)
   AND platform=@platform AND (@platform='WEB' OR app_info.id='com.ottojoe.sudokumap') AND user_pseudo_id IS NOT NULL
   AND (event_name=IF(@platform='WEB','first_visit','first_open') OR EXISTS (SELECT 1 FROM UNNEST(event_params) WHERE key='schema_rev' AND value.int_value=1))
), active AS (
 SELECT DISTINCT day,player FROM raw WHERE action_name IN ('surface_time','level_start','level_resume','lesson_practice')
), days AS (
 SELECT day FROM UNNEST(GENERATE_DATE_ARRAY(DATE_SUB(@until,INTERVAL 29 DAY),@until)) AS day
), audience AS (
 SELECT d.day, COUNT(DISTINCT IF(a.day=d.day,player,NULL)) AS dau,
 COUNT(DISTINCT IF(DATE_DIFF(d.day,a.day,DAY)<7,player,NULL)) AS wau, COUNT(DISTINCT player) AS mau
 FROM days d LEFT JOIN active a ON a.day BETWEEN DATE_SUB(d.day,INTERVAL 29 DAY) AND d.day GROUP BY d.day
), cohorts AS (
 SELECT player,MIN(day) AS first_day FROM raw WHERE action_name='first_open' GROUP BY player
), attempts AS (
 SELECT player,attempt,MIN(IF(action_name IN ('level_start','level_resume'),day,NULL)) AS started,
 ANY_VALUE(mode) AS mode, ANY_VALUE(variant) AS variant, ANY_VALUE(difficulty) AS difficulty, ANY_VALUE(lvl) AS lvl,
 COUNTIF(action_name='level_complete')>0 AS won, COUNTIF(action_name='level_fail')>0 AS failed,
 COUNTIF(action_name='level_leave')>0 AS left_game,
 MAX(IF(action_name='level_complete',seconds_played,NULL)) AS solve_time,
 MAX(IF(action_name='level_complete',mistakes,NULL)) AS errors,
 MAX(IF(action_name='level_complete',hints,NULL)) AS hints
 FROM raw WHERE attempt IS NOT NULL AND mode IN ('map','custom')
 GROUP BY player,attempt
), summary AS (
 SELECT day,'audience' AS section,LOWER(@platform) AS segment,dau AS n,wau AS x,mau AS y,0.0 AS z FROM audience
 UNION ALL
 SELECT first_day,'retention',CONCAT('D',CAST(age AS STRING)),COUNT(*),COUNT(a.player),0,0
 FROM cohorts c CROSS JOIN UNNEST([1,7,30]) AS age
 LEFT JOIN active a ON a.player=c.player AND DATE_DIFF(a.day,c.first_day,DAY)=age
 WHERE DATE_DIFF(@until,first_day,DAY)>=age GROUP BY first_day,age
 UNION ALL
 SELECT day,'screen',surface,COUNTIF(action_name='surface_open'),SUM(IFNULL(active_ms,0)),COUNT(DISTINCT player),0
 FROM raw WHERE action_name IN ('surface_open','surface_time') GROUP BY day,surface
 UNION ALL
 SELECT day,'hour',FORMAT('%02d',hr),COUNT(DISTINCT player),SUM(active_ms),COUNT(DISTINCT STRUCT_ID),0
 FROM (SELECT *,CONCAT(player,':',CAST(session_id AS STRING)) AS STRUCT_ID FROM raw WHERE action_name='surface_time')
 GROUP BY day,hr
 UNION ALL
 SELECT started,'progress',FORMAT('%s/%s/%s/%d',mode,variant,difficulty,lvl),
 COUNT(*),COUNTIF(won),COUNTIF(failed),COUNTIF(left_game) FROM attempts GROUP BY started,mode,variant,difficulty,lvl
 UNION ALL
 SELECT started,'solves',FORMAT('%s/%s/%s/%d',mode,variant,difficulty,lvl),COUNT(*),
 SUM(errors),SUM(hints),APPROX_QUANTILES(solve_time,100)[OFFSET(50)] FROM attempts WHERE won GROUP BY started,mode,variant,difficulty,lvl
 UNION ALL
 SELECT day,'ads',placement,COUNTIF(action_name='ad_request'),COUNTIF(action_name='ad_visible'),
 COUNTIF(action_name='ad_result' AND status_code='earned'),COUNTIF(status_code IN ('load_failed','show_failed','timeout'))
 FROM raw
 WHERE action_name IN ('ad_request','ad_visible','ad_result') GROUP BY day,placement
 UNION ALL
 SELECT day,'revenue',CONCAT(placement,'/',currency),COUNT(*),COUNT(DISTINCT player),SUM(micros),SUM(micros)/1000000
 FROM raw WHERE action_name='placement_value' GROUP BY day,placement,currency
 UNION ALL
 SELECT r.day,'arpdau',currency,MAX(a.dau),COUNT(*),SUM(micros),
 SAFE_DIVIDE(SUM(micros),1000000*MAX(a.dau))
 FROM raw r JOIN audience a USING(day) WHERE action_name='placement_value' GROUP BY r.day,currency
 UNION ALL
 SELECT day,'sessions',LOWER(@platform),COUNT(*),COUNT(DISTINCT player),SUM(ms),AVG(ms)/1000
 FROM (SELECT day,player,session_id,SUM(active_ms) AS ms FROM raw WHERE action_name='surface_time'
 AND session_id IS NOT NULL GROUP BY day,player,session_id) GROUP BY day
 UNION ALL
 SELECT day,'economy',currency,COUNT(*),SUM(GREATEST(delta,0)),SUM(GREATEST(-delta,0)),SUM(delta)
 FROM raw WHERE action_name='currency_change' GROUP BY day,currency
 UNION ALL
 SELECT day,'arena',outcome,COUNT(*),COUNT(DISTINCT player),0,AVG(latency)
 FROM raw WHERE action_name='arena_result' GROUP BY day,outcome
 UNION ALL
 SELECT day,'duel',CONCAT(IF(bot=1,'bot','pvp'),'/',outcome),COUNT(*),COUNT(DISTINCT player),SUM(mistakes),AVG(seconds_played)
 FROM raw WHERE action_name='duel_complete' GROUP BY day,bot,outcome
 UNION ALL
 SELECT day,'startup',app_version,COUNT(*),COUNT(DISTINCT player),0,APPROX_QUANTILES(latency,100)[OFFSET(95)]
 FROM raw WHERE action_name='app_timing' GROUP BY day,app_version
 UNION ALL
 SELECT day,'loadout',IF(action_name='prep_ability',CONCAT('ability/',ability),CONCAT('relic/',relic)),
 COUNT(*),COUNT(DISTINCT player),0,0 FROM raw WHERE action_name IN ('prep_confirm','prep_ability') GROUP BY 1,2,3
 UNION ALL
 SELECT day,'academy',CAST(lesson AS STRING),COUNTIF(action_name='lesson_open'),COUNTIF(action_name='lesson_ack'),COUNT(DISTINCT player),0
 FROM raw WHERE action_name IN ('lesson_open','lesson_ack') GROUP BY day,lesson
 UNION ALL
 SELECT day,'mode',FORMAT('%s/%s/%s/%d',mode,variant,difficulty,timer),COUNTIF(action_name='level_start'),
 COUNTIF(action_name='level_resume'),COUNTIF(action_name='level_complete'),COUNTIF(action_name='level_leave')
 FROM raw WHERE action_name IN ('level_start','level_resume','level_complete','level_leave') GROUP BY 1,2,3
 UNION ALL
 SELECT day,'version',app_version,COUNT(DISTINCT player),COUNTIF(action_name='level_start'),
 COUNTIF(action_name='level_complete'),COUNTIF(action_name='level_fail') FROM raw GROUP BY day,app_version
 UNION ALL
 SELECT day,'experiment',CONCAT(CAST(ad_gap AS STRING),'/',currency),COUNT(*),COUNT(DISTINCT player),SUM(micros),SUM(micros)/1000000
 FROM raw WHERE action_name='placement_value' GROUP BY day,ad_gap,currency
 UNION ALL
 SELECT day,'technique',technique,COUNTIF(action_name='hint_view'),COUNTIF(action_name='lesson_practice'),
 COUNTIF(outcome='correct'),COUNTIF(outcome='retry') FROM raw WHERE action_name IN ('hint_view','lesson_practice','practice_result')
 GROUP BY day,technique
 UNION ALL
 SELECT day,action_name,COALESCE(choice,clan_action,CAST(ad_gap AS STRING),'all'),COUNT(*),COUNT(DISTINCT player),0,0
 FROM raw WHERE action_name IN ('ux_feedback','clan_action','notification_choice','experiment_exposure')
 GROUP BY 1,2,3
)
SELECT * FROM summary WHERE day BETWEEN DATE_SUB(@until,INTERVAL 29 DAY) AND @until OR (section='retention' AND day IS NOT NULL)
ORDER BY day DESC,section,segment
