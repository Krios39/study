import java.util.concurrent._
object ExecutorTest  extends App{
  val executor = new ForkJoinPool
  executor.execute(new Runnable {
    override def run(): Unit = print("in thread")
  })
  Thread.sleep(5000)
}
