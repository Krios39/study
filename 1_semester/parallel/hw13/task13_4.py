import sys

from pyspark.sql import SparkSession
import pyspark.sql.functions as F
from graphframes import GraphFrame


def build_graph(spark, input_folder):
    business = spark.read.option("inferSchema", True).json(input_folder + "/business")
    review = spark.read.option("inferSchema", True).json(input_folder + "/review")
    user = spark.read.option("inferSchema", True).json(input_folder + "/user")

    user_v = (user.withColumn("type", F.lit("user")).withColumn("city", F.lit(""))
              .select(F.col("user_id").alias("id"), "name", "type", "city", "review_count"))
    business_v = (business.withColumn("type", F.lit("company"))
                  .select(F.col("business_id").alias("id"), "name", "type", "city", "review_count"))
    review_e = (review.withColumn("relationship", F.lit("reviewed"))
                .select(F.col("user_id").alias("src"), F.col("business_id").alias("dst"),
                        "relationship", "stars", "useful"))
    friend_e = (user.withColumn("relationship", F.lit("friend"))
                .withColumn("stars", F.lit(None).cast("long")).withColumn("useful", F.lit(None).cast("long"))
                .select(F.col("user_id").alias("src"), F.explode(F.split("friends", ", ")).alias("dst"),
                        "relationship", "stars", "useful"))

    g = GraphFrame(user_v.union(business_v), friend_e.union(review_e))
    g.cache()
    return g


def save(df, output_folder, name):
    df.coalesce(1).write.mode("overwrite").option("header", True).csv(f"{output_folder}/{name}")


def main():
    if len(sys.argv) != 3:
        print("Usage: task13_4.py <input_folder> <output_folder>")
        sys.exit(-1)
    input_folder, output_folder = sys.argv[1], sys.argv[2]

    spark = SparkSession.builder.appName("Task13_4").getOrCreate()
    spark.sparkContext.setLogLevel("WARN")

    g = build_graph(spark, input_folder)
    print(f"vertices: {g.vertices.count()}, edges: {g.edges.count()}")

    print("\n=== 1. Users with 5 star reviews to businesses in two different cities ===")
    two_cities = (g.find("(u)-[r1]->(b1); (u)-[r2]->(b2)")
                  .filter("b1.type = 'company' AND b2.type = 'company'")
                  .filter("r1.relationship = 'reviewed' AND r2.relationship = 'reviewed'")
                  .filter("r1.stars = 5 AND r2.stars = 5")
                  .filter("b1.city != b2.city"))
    users = (two_cities.select(F.col("u.id").alias("user_id"), F.col("u.name").alias("name"),
                               F.col("b1.city").alias("city"))
             .groupBy("user_id", "name").agg(F.countDistinct("city").alias("cities"))
             .orderBy(F.desc("cities"), "user_id"))
    print("number of such users:", users.count())
    users.show(10, False)
    save(users, output_folder, "users_5_stars_two_cities")

    print("\n=== 2. Top 5 businesses with the most conflicting reviews from pairs of friends ===")
    conflicts = (g.find("(u1)-[r1]->(b); (u2)-[r2]->(b); (u1)-[f]->(u2)")
                 .filter("b.type = 'company'")
                 .filter("r1.relationship = 'reviewed' AND r2.relationship = 'reviewed'")
                 .filter("f.relationship = 'friend'")
                 .filter("r1.stars <= 2 AND r2.stars >= 4"))
    top_conflicts = (conflicts.groupBy(F.col("b.id").alias("business_id"), F.col("b.name").alias("name"),
                                       F.col("b.city").alias("city"))
                     .count().orderBy(F.desc("count"), "business_id").limit(5))
    print("conflicting friend pairs in total:", conflicts.count())
    top_conflicts.show(5, False)
    save(top_conflicts, output_folder, "top5_conflicted_businesses")

    print("\n=== 3. Top 5 pairs of non-friends with the most equal reviews of the same business ===")
    same = (g.find("(u1)-[r1]->(b); (u2)-[r2]->(b); !(u1)-[]->(u2); !(u2)-[]->(u1)")
            .filter("b.type = 'company'")
            .filter("r1.relationship = 'reviewed' AND r2.relationship = 'reviewed'")
            .filter("r1.stars = r2.stars")
            .filter("u1.id < u2.id"))
    top_pairs = (same.groupBy(F.col("u1.id").alias("user1"), F.col("u1.name").alias("name1"),
                              F.col("u2.id").alias("user2"), F.col("u2.name").alias("name2"))
                 .count().orderBy(F.desc("count"), "user1", "user2").limit(5))
    top_pairs.show(5, False)
    save(top_pairs, output_folder, "top5_non_friend_pairs")

    spark.stop()


if __name__ == "__main__":
    main()
