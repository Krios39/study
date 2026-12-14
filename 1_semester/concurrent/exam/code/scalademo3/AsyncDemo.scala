import scala.async.Async.{async, await}
import scala.concurrent._
import ExecutionContext.Implicits.global
import scala.concurrent.duration.DurationInt

object AsyncDemo extends App{
  val future1: Future[Int] = Future.successful(40)
  val future2: Future[Int] = Future.successful(2)

  async {
    val result=await(future1) + await(future2)
    println(result)
  }

  println("do something")

}
