import { useContext, memo } from "react";
import { TodoDispatchContext } from "../contexts/context";
function TodoItem({id, content}) {
    const { deleteTodo } = useContext(TodoDispatchContext);
    const onDelete = () => {deleteTodo(id)}
    return (
        <div>
            {content} &nbsp;
            <button onClick={onDelete}>DELETE</button>
        </div>
    )
}

export default memo(TodoItem);
// memo 아이디랑 콘텐트가 바뀌지 않는이상 바꾸지마라!