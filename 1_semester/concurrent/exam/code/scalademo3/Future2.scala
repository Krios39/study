import scala.concurrent._
import scala.io.Source
import ExecutionContext.Implicits.global
import scala.util.Success

object Future2 extends App{
  val fileresult = Future{
    Source.fromFile("C:\\tmp\\all0.mol")
  }
  while(!fileresult.isCompleted){
    println(fileresult.value)
  }
  println(fileresult.value)
  fileresult.value.get.get.getLines().foreach(println(_))
  //fileresult.value match {
  //  case Some(Success(x)) => x.getLines() foreach println
  //}
}
