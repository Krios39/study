import sys

from pyspark.sql import SparkSession
import pyspark.sql.functions as F

TABLES = ["business", "checkin", "photo", "review", "tip", "user"]


def save(df, output_folder, name):
    df.coalesce(1).write.mode("overwrite").option("header", True).csv(f"{output_folder}/{name}")


def main():
    if len(sys.argv) != 3:
        print("Usage: task13_1.py <input_folder> <output_folder>")
        sys.exit(-1)
    input_folder, output_folder = sys.argv[1], sys.argv[2]

    spark = SparkSession.builder.appName("Task13_1").getOrCreate()
    spark.sparkContext.setLogLevel("WARN")

    t = {name: spark.read.option("inferSchema", True).json(f"{input_folder}/small_{name}") for name in TABLES}
    for name in TABLES:
        print(f"{name}: {t[name].count()} rows")

    review, business, photo, user = t["review"], t["business"], t["photo"], t["user"]

    print("\n=== 2. Top 5 users by number of 5 star reviews ===")
    review.select("user_id", "business_id", "stars", "date").show(5, False)
    star_counts = review.groupBy("user_id", "stars").agg(F.count("*").alias("starcount"))
    print("Grouped by user and stars:")
    star_counts.show(5, False)
    top_users = (star_counts.filter(F.col("stars") == 5)
                 .join(user.select("user_id", "name"), "user_id", "left")
                 .orderBy(F.desc("starcount"), "user_id")
                 .limit(5))
    top_users.show(5, False)
    save(top_users, output_folder, "top5_users_5_stars")

    print("\n=== 3. Average stars of businesses with takeout and a menu photo ===")
    menu = photo.filter(F.col("label") == "menu").select("business_id").distinct()
    takeout = (business.filter(F.col("attributes.RestaurantsTakeOut") == "True")
               .select("business_id", "name", "city"))
    reviews = review.select("business_id", "stars")
    joined = takeout.join(menu, "business_id").join(reviews, "business_id")
    print("businesses with takeout and a menu photo:", takeout.join(menu, "business_id").count())
    print("their reviews:", joined.count())
    overall = joined.agg(F.round(F.avg("stars"), 3).alias("avg_stars"), F.count("*").alias("reviews"),
                         F.countDistinct("business_id").alias("businesses"))
    overall.show(truncate=False)
    per_business = (joined.groupBy("business_id", "name", "city")
                    .agg(F.round(F.avg("stars"), 2).alias("avg_stars"), F.count("*").alias("reviews"))
                    .orderBy(F.desc("reviews"), "business_id"))
    per_business.show(10, False)
    save(overall, output_folder, "takeout_menu_avg_stars")
    save(per_business, output_folder, "takeout_menu_per_business")

    print("\n=== 4. Pivot: average stars by city and month ===")
    dated = (review.select("business_id", "stars", F.substring("date", 1, 7).alias("month"))
             .join(business.select("business_id", "city"), "business_id"))
    pivot = (dated.groupBy("city").pivot("month").agg(F.round(F.avg("stars"), 2))
             .orderBy("city"))
    months = pivot.columns[1:]
    print(f"pivot: {pivot.count()} cities x {len(months)} months ({months[0]} .. {months[-1]})")
    pivot.select(["city"] + months[-6:]).show(20, False)
    save(pivot, output_folder, "pivot_city_month")

    spark.stop()


if __name__ == "__main__":
    main()
