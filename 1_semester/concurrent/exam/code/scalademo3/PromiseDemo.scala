import scala.concurrent.{Future, Promise}
import scala.concurrent.ExecutionContext.Implicits.global

object PromiseDemo extends App {

  val p = Promise[Int]()
  val f = p.future

  val producer = Future {
    val r = 6+5
    p.success(r)
    Thread.sleep(5000)
    println(8+9)
  }

  val consumer = Future {
    4/6
    f.foreach { r =>
      println(r)
    }
  }

  Thread.sleep(5000)

}
