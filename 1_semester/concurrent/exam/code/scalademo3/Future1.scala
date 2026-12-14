import scala.concurrent._
import ExecutionContext.Implicits.global

object Future1 extends App{
  Future{
    println("Here I am")
  }
  println("Here I was")
  Thread.sleep(1000)

}
