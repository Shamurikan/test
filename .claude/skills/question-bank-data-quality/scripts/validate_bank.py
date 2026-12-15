#!/usr/bin/env python3
"""Validate core Luminate question-bank invariants using the Python standard library."""
import argparse, json, sys
from pathlib import Path
TYPES={'single_choice','multiple_select','true_false','short_answer','essay','cloze','matching','ordering','unsupported'}
BLOCKS={'paragraph','heading','list','table','image','audio','quote','divider','unknown'}

def main():
    parser=argparse.ArgumentParser(description=__doc__)
    parser.add_argument('json_file',type=Path)
    args=parser.parse_args()
    try:
        data=json.loads(args.json_file.read_text(encoding='utf-8-sig'))
    except Exception as exc:
        print(f'FATAL: invalid JSON: {exc}')
        return 2
    errors=[]; warnings=[]
    if not isinstance(data,dict):
        print('FATAL: root must be an object')
        return 2
    if data.get('schema_version')!='1.0.0':
        errors.append('schema_version must be 1.0.0')
    bank=data.get('bank')
    if not isinstance(bank,dict):
        errors.append('bank must be an object')
    else:
        for key in ('id','title','version'):
            if not isinstance(bank.get(key),str) or not bank[key].strip():
                errors.append(f'bank.{key} is required')
    questions=data.get('questions')
    if not isinstance(questions,list) or not questions:
        errors.append('questions must be a non-empty array')
        questions=[]
    ids=set(); total=ready=auto=0
    for index,question in enumerate(questions):
        prefix=f'questions[{index}]'; total+=1
        if not isinstance(question,dict):
            errors.append(f'{prefix} must be an object'); continue
        qid=question.get('id')
        if not isinstance(qid,str) or not qid.strip():
            errors.append(f'{prefix}.id is required')
        elif qid in ids:
            errors.append(f'{prefix}.id duplicates {qid}')
        else:
            ids.add(qid)
        qtype=question.get('type')
        if qtype not in TYPES:
            errors.append(f'{prefix}.type is not supported: {qtype}')
        content=question.get('content')
        if not isinstance(content,list) or not content:
            errors.append(f'{prefix}.content must be a non-empty array')
        else:
            for j,block in enumerate(content):
                if not isinstance(block,dict) or block.get('kind') not in BLOCKS:
                    errors.append(f'{prefix}.content[{j}] has invalid kind')
        options=question.get('options',[])
        if not isinstance(options,list):
            errors.append(f'{prefix}.options must be an array'); options=[]
        option_ids=[]
        for j,option in enumerate(options):
            if not isinstance(option,dict) or not isinstance(option.get('id'),str) or not option['id'].strip():
                errors.append(f'{prefix}.options[{j}] needs an id'); continue
            option_ids.append(option['id'])
            if 'content' not in option and not isinstance(option.get('text'),str):
                errors.append(f'{prefix}.options[{j}] needs content or text')
        if len(set(option_ids))!=len(option_ids):
            errors.append(f'{prefix} has duplicate option IDs')
        response=question.get('response')
        if not isinstance(response,dict):
            errors.append(f'{prefix}.response is required'); continue
        if response.get('type')!=qtype:
            errors.append(f'{prefix}.response.type must match question type')
        if qtype in {'single_choice','multiple_select'}:
            keys=response.get('correct_option_ids')
            if not isinstance(keys,list) or not keys:
                errors.append(f'{prefix} requires correct_option_ids')
            else:
                missing=set(keys)-set(option_ids)
                if missing:
                    errors.append(f'{prefix} answer refers to unknown option IDs: {sorted(missing)}')
                if qtype=='single_choice' and len(keys)!=1:
                    errors.append(f'{prefix} single_choice must have exactly one key')
                if qtype=='multiple_select' and len(set(keys))!=len(keys):
                    errors.append(f'{prefix} multiple_select has duplicate keys')
                if not missing and response.get('ready_for_auto_grading') is True:
                    auto+=1
        if qtype=='true_false' and not isinstance(response.get('boolean_value'),bool):
            errors.append(f'{prefix} true_false requires boolean_value')
        if qtype in {'short_answer','essay','cloze','matching','ordering'} and response.get('ready_for_auto_grading') is True:
            warnings.append(f'{prefix} non-MCQ type is marked auto-grade; confirm the grading implementation')
        review=question.get('review',{})
        if isinstance(review,dict) and review.get('ready_for_quiz') is True:
            ready+=1
            if review.get('status') in {'held','unresolved','unsupported','not_reviewed'}:
                errors.append(f'{prefix} is quiz-ready but review status is {review.get("status")}')
        if isinstance(review,dict) and review.get('ready_for_quiz') is True and question.get('media_asset_ids'):
            asset_ids={asset.get('id') for asset in data.get('assets',[]) if isinstance(asset,dict)}
            missing=set(question['media_asset_ids'])-asset_ids
            if missing:
                errors.append(f'{prefix} references missing assets: {sorted(missing)}')
    print(f'Questions: {total}; review-ready: {ready}; unambiguous auto-keyed MCQ: {auto}')
    for warning in warnings: print('WARNING:',warning)
    for error in errors: print('ERROR:',error)
    if errors: return 1
    print('PASS: core Luminate bank integrity checks')
    return 0

if __name__=='__main__': sys.exit(main())
