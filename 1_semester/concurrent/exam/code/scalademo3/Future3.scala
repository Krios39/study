import scala.concurrent._
import ExecutionContext.Implicits.global
import scala.concurrent.duration.DurationInt
import scala.io.Source
import scala.util._

object Future3 extends  App{
  val fileresult = Future {
    Source.fromFile("C:\\tmpu\\all0.mol")
  }

  fileresult onComplete {
    case Success(value) => println(s"Success: $value")
    case Failure(exception) =>   println(s"Exception: ${exception.getMessage}")
  }

  Await.result(fileresult,5 seconds)
  //Thread.sleep(5000)
}
