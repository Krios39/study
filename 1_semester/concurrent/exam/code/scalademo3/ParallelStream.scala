import scala.collection.parallel.immutable.ParVector
import scala.concurrent.ExecutionContext
import scala.sys.process._

object ParallelStream extends App{

  val list = (1 to 10).toList
  println((list).par.map(_ + 42))

  val parlist = ParVector(1,2,3,4,5)
  println((parlist).map(_ + 4))


}
