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


def main():
    if len(sys.argv) != 3:
        print("Usage: task13_3.py <input_folder> <output_folder>")
        sys.exit(-1)
    input_folder, output_folder = sys.argv[1], sys.argv[2]

    spark = SparkSession.builder.appName("Task13_3").getOrCreate()
    spark.sparkContext.setLogLevel("WARN")

    g = build_graph(spark, input_folder)
    print(f"vertices: {g.vertices.count()}, edges: {g.edges.count()}")
    print("Vertices with review_count:")
    g.vertices.show(5, False)
    print("Edges with useful:")
    g.edges.filter("relationship = 'reviewed'").show(5, False)
    g.edges.filter("relationship = 'friend'").show(3, False)

    print("=== BFS: users named Eva -> businesses with at least 10 reviews, last edge a 5 star review ===")
    paths = g.bfs(
        fromExpr="name = 'Eva'",
        toExpr="type = 'company' AND review_count >= 10",
        edgeFilter="relationship = 'friend' OR stars = 5",
        maxPathLength=10,
    )
    cols = paths.columns
    print(f"paths found: {paths.count()}, path length (edges): {(len(cols) - 1) // 2}")
    flat = paths.select(
        F.col("from.name").alias("user"),
        F.col("from.id").alias("user_id"),
        *[F.col(f"{c}.relationship").alias(c) for c in cols if c.startswith("e")],
        *[F.col(f"{c}.name").alias(c) for c in cols if c.startswith("v")],
        F.col("to.name").alias("business"),
        F.col("to.city").alias("city"),
        F.col("to.review_count").alias("business_reviews"),
        F.col(f"{cols[-2]}.stars").alias("last_stars"),
    ).orderBy("user_id", "business")
    flat.show(20, False)
    flat.coalesce(1).write.mode("overwrite").option("header", True).csv(f"{output_folder}/bfs_eva")

    spark.stop()


if __name__ == "__main__":
    main()
