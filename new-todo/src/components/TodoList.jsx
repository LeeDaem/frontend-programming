import { useContext } from "react"
import { TodoContext } from "../contexts/context"
import TodoItem from "./TodoItem";

function TodoList () {
    const {todos} = useContext(TodoContext);
    return (
        <>
            {todos.map(t => <TodoItem key = {t.id} {...t}/>)}
        </>
    )
}
export default TodoList