import scala.concurrent._
import ExecutionContext.Implicits.global

object Indeterministic extends App{
  implicit class FutureOps[T](val self:Future[T]) {
    def or(that: Future[T]): Future[T] = {
      val p=Promise[T]
      self.onComplete{case x => p tryComplete(x)}
      that.onComplete{case x => p tryComplete(x)}
      p.future
    }
  }

  val future1: Future[Int] = Future.successful(40)
  val future2: Future[Int] = Future.successful(2)

  future1.or(future2).onComplete {case x => println(x)}

  Thread.sleep(1000)
}
