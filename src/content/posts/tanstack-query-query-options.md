---
title: TanStack Query queryOptions로 구조 변경하기
description: queryOptions로 query들을 팩토리 형태로 관리하기
date: 2026-02-06
tag: React
---

## 기존 사용

TanStack Query를 활용해서 API 호출 결과를 관리할 때 커스텀 훅을 제작하여 데이터를 관리해왔습니다. 각각의 호출 결과에 대한 커스텀 훅을 제작하다보니 파일이 점점 많아져 파일을 찾기가 어려워지게 되었습니다.

```text
src
└── hooks
    └── api
        ├── useGetTaskList.ts
        ├── useGetTaskDetail.ts
        ├── useGetTaskItems.ts
        └── ...
```

또한 refetch를 위해 `mutation`에서 `invalidateQueries`로 query key를 입력할 때 어떤 key인지 몰라 이전에 선언했던 `useQuery`훅을 다시 들여다보곤 했습니다.

```ts
import { getTaskList } from "@/api/task/get-task-list";
import { useQuery } from "@tanstack/react-query";

const useGetTaskList = (groupId: number, taskListId: number, date: string) => {
  return useQuery({
    queryKey: ["taskList", groupId, taskListId, date],
    queryFn: () => getTaskList(groupId, taskListId, date),
    staleTime: 1000 * 60 * 5,
    enabled: !!taskListId && !!date,
  });
};

export default useGetTaskList;
```

이걸 어떻게 개선할 방법이 없을지 찾아보던 중 `queryOptions`를 활용해서 구조를 변경하는 방법을 보게되어 제가 했던 프로젝트에 적용시켜보려고 합니다.

## queryOptions 사용

`queryOptions`를 사용하여 `useQuery`훅에 사용되는 옵션들을 정의해둘 폴더를 따로 생성하겠습니다.

```text
src
└── queries
    └── taskQueries.ts
```

이제 관심사가 같은 훅들을 하나의 파일 안에 하나의 객체로 묶어줍니다.

```ts
import { queryOptions } from "@tanstack/react-query";
import {
  GetTaskDetailData,
  GetTaskItemsData,
  GetTaskListData,
} from "../api/task/types";
import { getTaskList } from "@/api/task/get-task-list";
import { getTaskDetail } from "@/api/task/get-task-detail";
import getTaskItems from "@/api/task/get-task-items";

export const taskQueries = {
  allKey: () => ["task"],
  list: ({ groupId, taskListId, date }: GetTaskListData) =>
    queryOptions({
      queryKey: [...taskQueries.allKey(), "list", groupId, taskListId, date],
      queryFn: () => getTaskList(groupId, taskListId, date),
      enabled: !!taskListId && !!date,
    }),
  detail: ({ groupId, taskListId, taskId }: GetTaskDetailData) =>
    queryOptions({
      queryKey: [...taskQueries.allKey(), "detail", groupId, taskListId, taskId],
      queryFn: () => getTaskDetail(groupId, taskListId, taskId),
      enabled: !!taskId,
    }),
  item: ({ groupId, taskListId, date }: GetTaskItemsData) =>
    queryOptions({
      queryKey: [...taskQueries.allKey(), "items", groupId, taskListId, date],
      queryFn: () => getTaskItems(groupId, taskListId, date),
      enabled: !!taskListId && !!date,
    }),
};
```

`allKey` 프로퍼티로 공통 key를 선언합니다. 그리고 각 역할에 맞는 프로퍼티 이름을 선언하여 값으로 `queryOptions`를 반환하는 함수를 선언합니다.

각 `queryOptions`의 queryKey 옵션에 공통 key로 선언해둔 함수를 호출하고 각 역할에 맞는 key를 따로 선언해주었습니다. (`"list"`, `"detail"`, `"items"`)

이제 데이터 페칭이 필요한 위치에서 `useQuery`훅의 옵션으로 사용해줍니다.

```ts
const { data: taskListData } = useQuery(
  taskQueries.list({
    groupId,
    taskListId,
    date: new Date().toLocaleDateString("sv-SE"),
  })
);
```

캐시 초기화를 위해 `invalidateQueries`를 사용할 때에도 이 옵션을 가져와서 query key로 사용할 수 있습니다.

```ts
const usePatchTaskList = () => {
  const queryClient = useQueryClient();
  const toast = useToast();

  return useMutation({
    mutationFn: patchTaskList,
    onSuccess: (_, variables) => {
      queryClient.invalidateQueries({
        queryKey: taskQueries.list({
          groupId: variables.groupId,
          taskListId: variables.taskListId,
          date: new Date().toLocaleDateString("sv-SE"),
        }).queryKey,
      });
    },
    onError: () => toast.error("변경에 실패했습니다."),
  });
};

export default usePatchTaskList;
```

할 일 목록 수정이 성공하면 할 일 목록을 refetch 합니다. `onSuccess`에서 `patchTaskList`의 매개변수 값을 사용해 query key를 가져와서 사용합니다.

`mutationOptions`를 사용해서 `useMutation`훅의 옵션들도 따로 선언할 수 있긴하지만 저의 경우에는 `onSuccess`에서 `queryClient`를 사용하기 위해 `useQueryClient()`훅을 사용하기 때문에 객체 안에서 훅을 호출할 수 없어 커스텀 훅으로 두었습니다. 최근 버전에서는 `onSuccess`의 마지막 인자인 `context.client`로도 `queryClient`를 사용할 수 있습니다. 또한 query key를 중복해서 사용하는 경우가 거의 없기 때문에 `useMutation`은 커스텀 훅을 통해 따로 데이터를 전달받는 것이 더 편해보입니다.

## 마무리

TanStack Query를 사용하면서 훅 생성으로 인해 불어나는 파일과 어떤 query key를 사용했는지 다시 확인하러가는 경우가 종종 있었는데 해당 구조를 통해 이런 문제점들을 해결할 수 있어서 매우 만족스럽습니다.

> [React Query Options 기반 관리 패턴 | ubin.log](https://velog.io/@ubin_ing/react-query-options-basement-pattern)
> 
> [Query Options | TanStack Query](https://tanstack.com/query/latest/docs/framework/react/guides/query-options)
