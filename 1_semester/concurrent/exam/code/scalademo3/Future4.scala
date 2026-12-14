import scala.concurrent._
import ExecutionContext.Implicits.global
import scala.concurrent.duration.DurationInt
import scala.io.Source
import scala.util._

object Future4 extends  App{
  val fileresult = Future {
    Source.fromFile("C:\\tmp\\all0.mol")
  }

  def find(lines: List[String], word: String){
    lines.filter(_.contains(word)).par.foreach(println(_))
  }

  fileresult onComplete {
    case Success(value) => println("Success:"+Thread.currentThread().getName());find(value.getLines().toList,"M  END")
  }

  fileresult onComplete {
    case Success(value) => println("Success:"+Thread.currentThread().getName());find(value.getLines().toList,"PUBCHEM")
  }

  Thread.sleep(5000)

}
