#!/bin/bash
cd "$(dirname "$0")"
source ~/sparkenv13/bin/activate
SUBMIT=spark-submit
PACKAGES=io.graphframes:graphframes-spark4_2.13:0.12.3

run() {
  local task=$1 input=$2 extra=$3
  $SUBMIT $extra task$task.py $input out_$task 2>spark_$task.log | tee output_$task.txt
  local status=${PIPESTATUS[0]}
  echo "exit $status"
  [ "$status" -ne 0 ] && grep -E "Error|Exception" spark_$task.log | head -5
}

for task in "$@"; do
  case $task in
    13_1) run 13_1 yelp_small ;;
    13_3) run 13_3 yelp_graph "--packages $PACKAGES" ;;
    13_4) run 13_4 yelp_graph "--packages $PACKAGES --driver-memory 4g" ;;
    bonus) $SUBMIT task13_bonus.py yelp_small/small_review yelp_small/small_business AFINN-111.txt 3 out_13_bonus_small 2>spark_bonus.log | tee output_13_bonus_small.txt
           echo "exit ${PIPESTATUS[0]}"
           $SUBMIT task13_bonus.py yelp_graph/review yelp_graph/business AFINN-111.txt 10 out_13_bonus_graph 2>>spark_bonus.log | tee output_13_bonus_graph.txt
           echo "exit ${PIPESTATUS[0]}" ;;
  esac
done
