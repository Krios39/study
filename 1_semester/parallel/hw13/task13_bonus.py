import re
import sys

from pyspark.sql import SparkSession, Window
import pyspark.sql.functions as F
from pyspark.sql.types import IntegerType

WORD = re.compile(r"[a-z][a-z']*")


def load_lexicon(path):
    lexicon = {}
    with open(path, encoding="utf-8") as f:
        for line in f:
            term, score = line.rstrip("\n").rsplit("\t", 1)
            lexicon[term] = int(score)
    return lexicon


def make_sentiment(lexicon):
    longest = max(len(term.split()) for term in lexicon)

    def sentiment(text):
        if text is None:
            return None
        words = WORD.findall(text.lower())
        score, i = 0, 0
        while i < len(words):
            for n in range(min(longest, len(words) - i), 0, -1):
                term = " ".join(words[i:i + n])
                if term in lexicon:
                    score += lexicon[term]
                    i += n
                    break
            else:
                i += 1
        return score

    return sentiment


def save(df, output_folder, name):
    df.coalesce(1).write.mode("overwrite").option("header", True).csv(f"{output_folder}/{name}")


def main():
    if len(sys.argv) != 6:
        print("Usage: task13_bonus.py <review_folder> <business_folder> <lexicon> <min_reviews> <output_folder>")
        sys.exit(-1)
    review_folder, business_folder, lexicon_path = sys.argv[1], sys.argv[2], sys.argv[3]
    min_reviews, output_folder = int(sys.argv[4]), sys.argv[5]

    spark = SparkSession.builder.appName("Task13_bonus").getOrCreate()
    spark.sparkContext.setLogLevel("WARN")

    lexicon = load_lexicon(lexicon_path)
    print(f"lexicon: {len(lexicon)} terms")
    sentiment = F.udf(make_sentiment(lexicon), IntegerType())

    review = spark.read.option("inferSchema", True).json(review_folder)
    business = spark.read.option("inferSchema", True).json(business_folder)
    print(f"reviews: {review.count()}, businesses: {business.count()}")

    scored = (review.select("review_id", "business_id", "stars", "text")
              .withColumn("sentiment", sentiment("text"))
              .cache())
    print("Scored reviews:")
    scored.select("review_id", "stars", "sentiment", F.substring("text", 1, 60).alias("text")).show(5, False)
    print("Mean sentiment by review stars:")
    scored.groupBy("stars").agg(F.round(F.avg("sentiment"), 2).alias("avg_sentiment"), F.count("*").alias("reviews")).orderBy("stars").show()

    lowest = (scored.groupBy("business_id")
              .agg(F.round(F.avg("sentiment"), 2).alias("avg_sentiment"), F.count("*").alias("reviews"),
                   F.round(F.avg("stars"), 2).alias("avg_stars"))
              .filter(F.col("reviews") >= min_reviews)
              .join(business.select("business_id", "name", "city"), "business_id")
              .orderBy("avg_sentiment", "business_id")
              .limit(10)
              .select("business_id", "name", "city", "reviews", "avg_stars", "avg_sentiment")
              .cache())
    print(f"=== Top 10 businesses with the lowest average review sentiment (at least {min_reviews} reviews) ===")
    lowest.show(10, False)
    save(lowest, output_folder, "lowest_sentiment_businesses")

    rank = Window.partitionBy("business_id").orderBy("sentiment", "review_id")
    worst = (scored.join(lowest.select("business_id", "name"), "business_id")
             .withColumn("rank", F.row_number().over(rank))
             .filter("rank = 1")
             .select("business_id", "name", "review_id", "stars", "sentiment", "text")
             .orderBy("sentiment", "business_id"))
    print("=== Most negative review of each of these businesses ===")
    worst.select("name", "stars", "sentiment", F.substring("text", 1, 90).alias("text")).show(10, False)
    save(worst, output_folder, "most_negative_reviews")

    spark.stop()


if __name__ == "__main__":
    main()
