import { useReducer, useCallback, useMemo } from "react";
import { TodoContext, TodoDispatchContext } from "./context";
import { todoReducer } from "../reducers";

export function TodoProvider({children}) {
    const [todos, dispatch] = useReducer(todoReducer, []);

    const addTodo = useCallback((todo)=> {
        dispatch({type:"ADD", payload:todo})
    }, [dispatch]);

    const deleteTodo = useCallback((id)=> {
        dispatch({type:"DELETE", id:id})
    }, [dispatch]);

    const todoDispatch = useMemo(() => { return {addTodo, deleteTodo}}, [addTodo, deleteTodo])
    return (
        <TodoContext.Provider value={{todos}}>
            <TodoDispatchContext.provider value={todoDispatch}>
                {children}
            </TodoDispatchContext.provider>
        </TodoContext.Provider>
    )
}