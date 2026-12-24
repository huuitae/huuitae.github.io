---
title: Next.js parallel routes와 query string으로 master/detail 패턴 UI 제작
description: 오른쪽에서부터 슬라이드 되어 표출되는 UI 제작기 Next.js를 곁들인.
date: 2026-01-20
tag: Next.js
---

![할 일 목록 오른쪽에 상세 페이지가 열린 화면](./images/make-master-detail-ui/03.webp)

## Master/Detail

이번에 맡은 팀 프로젝트에서 할 일 목록을 표출하는 페이지와 그 할 일 목록의 상세 내용을 표출하는 페이지의 구현을 맡게 되었습니다. 해당 페이지는 Master/Detail 패턴으로 구현해야 했습니다. 여기서 Master/Detail 패턴은 왼쪽에는 목록을, 오른쪽에는 상세 내용을 표출하는 UI를 의미합니다.

![왼쪽에 목록, 오른쪽에 상세 내용이 있는 Master/Detail 패턴 예시](./images/make-master-detail-ui/01.jpg)

해당 UI를 구현하기 위해 Next.js의 `Parallel Routes`를 이용하여 목록 페이지와 상세 페이지를 한 화면에 따로 렌더링했습니다. 새로고침을 해도 목록을 표출하는 페이지와 상세 내용을 표출하는 페이지가 유지되도록 구현하기 위해 `query string`을 사용할 예정입니다.

## 구현 계획

1. 사용자가 목록 페이지에 접속합니다.
2. 목록 페이지에서 목록을 클릭하여 노션처럼 상세 페이지를 오른쪽에서 왼쪽으로 슬라이드 애니메이션을 사용하여 표출합니다.
3. 상세 페이지에서 할 일 내용을 수정합니다.
4. 상세 페이지를 닫습니다. 닫을 때 오른쪽으로 슬라이드 애니메이션을 적용하여 페이지를 닫습니다.

이 상세 페이지는 query string으로 주어진 `task` 값을 사용하여 내용을 가져와 표출합니다. 페이지가 닫힐 때에는 다시 오른쪽으로 슬라이드 애니메이션을 적용하여 페이지를 닫습니다.

애니메이션 구현은 [framer-motion](https://www.npmjs.com/package/framer-motion) 라이브러리를 사용했습니다. 지금은 라이브러리 이름이 Motion으로 바뀌어, 공식 문서에서는 `motion`을 설치하고 `motion/react`에서 가져오는 방식을 안내하고 있습니다.

처음에는 parallel routes를 사용하지 않고 쿼리스트링만 사용해서 하나의 컴포넌트로 구현해도 괜찮을 것 같다고 생각했었습니다.

하지만 하나의 컴포넌트로 구현을 하게 된다면 상세 페이지에서 내용을 수정할 때와 할 일 완료/미완료 버튼으로 인한 상태 변화 등 여러 상태들이 변할 때마다 상세 페이지 뿐만 아니라 목록 페이지도 다시 렌더링 되는 문제가 발생할 것 같았기 때문에 별도의 페이지로 구성하였습니다.

## 페이지 구현

할 일 목록 페이지는 `/tasklist?list=1`과 같은 형태로 접근할 수 있도록 구현했습니다.

그리고 할 일 상세 페이지를 병렬 라우팅으로 표출하기 위해 `tasklist` 세그먼트에 `@task` slot을 생성합니다.

```text
// 구조
📦 src
   └─ app
      └─ [groupId]
         ├─ tasklist
         │  ├─ layout.tsx
         │  ├─ page.tsx
         │  └─ @task
         │     └─ page.tsx
         └─ page.tsx
```

`tasklist`의 `layout.tsx`에서 병렬 라우팅으로 표출할 `@task` slot을 prop으로 받아 return합니다.

```tsx
// tasklist/layout.tsx
const Layout = ({
  children,
  task,
}: {
  children: ReactNode;
  task: ReactNode;
}) => {
  return (
    <div className="flex">
      <div className="flex min-h-screen w-full justify-center overflow-auto">
        {children}
      </div>
      {task}
    </div>
  );
};
export default Layout;
```

목록 상세 페이지는 `/tasklist?list=1&task=1`과 같은 형태로 접근할 수 있도록 했습니다. 따라서 쿼리스트링의 `task` 값을 사용해 상세 페이지를 표출합니다.

`task` 값을 가져오지 못하게 되면 페이지가 닫히게 될 텐데 이때 바로 컴포넌트가 언마운트 되어 애니메이션을 구현할 수 없는 문제가 있었지만 framer motion 라이브러리의 `<AnimatePresence />` 컴포넌트를 사용하면 컴포넌트가 언마운트 될 때 애니메이션을 구현할 수 있습니다.

```tsx
// @task/page.tsx return문

return (
    <AnimatePresence mode="wait">
      {taskId ? (
        <motion.aside
          key={taskId}
          variants={pageVariants}
          initial="initial"
          animate="visible"
          exit="exit"
        >
          <TaskDetailWrapper onClose={handleClose}>
            <div className="flex flex-col gap-5">
              <div className="flex flex-col gap-10 tablet:gap-14 pc:gap-[68px]">
                <TaskDetailContents
                  {...taskDetailData}
                  createdAt={taskDetailData?.recurring?.createdAt}
                  groupId={groupId}
                  taskListId={taskListId}
                  taskId={taskId}
                  isPending={isPending}
                />
                <div className="flex flex-col gap-4">
                  <div className="flex items-center gap-1">
                    <Icon
                      icon="comment"
                      className="h-[18px] w-[18px] tablet:h-5 tablet:w-5"
                    />
                    <span className="text-lg font-bold text-blue-200">
                      {taskDetailData?.commentCount || 0}
                    </span>
                  </div>
                  <TaskDetailInputReply taskId={taskId} />
                </div>
              </div>
              <TaskDetailComment taskId={taskId} />
            </div>
          </TaskDetailWrapper>
        </motion.aside>
      ) : null}
    </AnimatePresence>
  );
```

`<AnimatePresence />` 컴포넌트가 자식 컴포넌트의 언마운트를 감지하면 애니메이션이 종료될 때까지 언마운트 시점을 늦춥니다. 따라서 페이지가 사라지는 애니메이션을 전부 표출한 후에 자식 컴포넌트가 언마운트 됩니다.

`mode="wait"` 옵션을 사용하면 하나의 구성요소만 렌더링 하게 하고 기존 요소의 애니메이션이 종료될 때까지 기다린 후 다음 요소에 애니메이션을 적용합니다.

적용된 애니메이션입니다.

```ts
const pageVariants = {
  initial: {
    x: '100%',
    opacity: 0,
  },
  visible: {
    x: 0,
    opacity: 1,
    transition: {
      type: 'tween',
      ease: 'easeOut',
      duration: 0.2,
    } as const,
  },
  exit: {
    x: '100%',
    opacity: 0,
    transition: {
      type: 'tween',
      ease: 'easeIn',
      duration: 0.2,
    } as const,
  },
};
```

처음 상태인 `initial`로 오른쪽 맨 끝에 위치한 상태입니다. 페이지가 표출될 때 `visible` 애니메이션이 실행되면서 페이지가 표출되고, 페이지가 닫힐 때 `exit` 애니메이션이 실행되면서 페이지가 닫히게 됩니다.

![목록을 누르면 상세 페이지가 오른쪽에서 밀려 들어오는 모습](./images/make-master-detail-ui/02.gif)

이렇게 parallel routes와 쿼리스트링을 사용한 페이지에 framer-motion 라이브러리로 애니메이션을 적용하여 상세 페이지가 오른쪽에서 튀어나오는 master/detail 형태의 페이지를 제작해보았습니다.

해당 페이지를 구현하면서 Next.js의 병렬 라우팅 기능을 응용해보고 framer-motion 라이브러리의 사용법도 간단하게 익힐 수 있었습니다.

> [_Master the Master-Detail Pattern - Windows Blogs_](https://blogs.windows.com/windowsdeveloper/2017/05/01/master-master-detail-pattern/)
> 
> [_React Animate Presence 개념부터 구현까지 - 냠냠맨_](https://xionwcfm.tistory.com/449)
